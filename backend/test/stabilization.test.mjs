import { test, after, mock, describe } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { createServer } from "node:net";
import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import axios from "axios";
import { encrypt, decrypt } from "../dist/shared/utils/encrypt-decrypt-key.js";

describe("LinkedPost V2", { concurrency: false }, async () => {
  // Never use a supplied database URL. Create our own loopback-only cluster.
  const temp = mkdtempSync(join(tmpdir(), "linkedpost-test-"));
  const dir = join(temp, "cluster");
  const password = randomUUID();
  const passwordFile = join(temp, "pw");
  writeFileSync(passwordFile, password, { mode: 0o600 });
  const run = (cmd, args) => execFileSync(join(process.env.PG_BIN || "", cmd), args, { stdio: ["ignore", "ignore", "inherit"] });
  const probe = createServer();
  await new Promise(r => probe.listen(0, "127.0.0.1", r));
  const { port } = probe.address();
  await new Promise(r => probe.close(r));
  run("initdb", ["-D", dir, "-U", "test_owner", "--auth=scram-sha-256", "--pwfile", passwordFile, "-E", "UTF8", "--locale=C"]);
  run("pg_ctl", ["-D", dir, "-o", `-h 127.0.0.1 -p ${port} -F`, "-l", join(temp, "test.log"), "-w", "start"]);
  const pool = new pg.Pool({ host: "127.0.0.1", port, user: "test_owner", password, database: "postgres", ssl: false });
  after(async () => {
    await pool.end();
    run("pg_ctl", ["-D", dir, "-w", "stop"]);
    rmSync(temp, { recursive: true, force: true });
  });
  const sql = async (query, args) => (await pool.query(query, args)).rows;
  assert.equal(resolve((await sql("show data_directory"))[0].data_directory), resolve(dir));
  await sql(readFileSync("drizzle/0000_wise_shriek.sql", "utf8"));
  // Schema already uses scheduled, but the original snapshot predates this enum value.
  await sql("ALTER TYPE post_status_enum ADD VALUE IF NOT EXISTS 'scheduled' BEFORE 'published'");
  const db = drizzle(pool);
  const env = { NODE_ENV: "test", CLIENT_URL: "http://localhost:5173", JWT_ACCESS_SECRET: randomUUID(),
    JWT_REFRESH_SECRET: randomUUID(), JWT_ACCESS_SECRET_EXPIRY: "10m", JWT_REFRESH_SECRET_EXPIRY: "30d" };
  process.env.ENCRYPTION_SECRET = randomUUID();
  mock.module("../dist/config/env.js", { namedExports: { env, isProd: false, isTest: true, isDev: false } });
  mock.module("../dist/db/db.js", { defaultExport: db, namedExports: { db } });
  mock.module("../dist/shared/logger/logger.js", { defaultExport: new Proxy({}, { get: (_, level) => (fields, msg) => { if (level === "error" && fields?.module === "auth") console.error(msg, fields.err?.split("\n")[0]); } }) });
  const [owner, other] = await sql("INSERT INTO users(name,email) VALUES ('A','a@example.org'),('B','b@example.org') RETURNING *");
  const user = owner.id;
  const future = new Date(Date.now()+3600000);
  const post = async (status, urn = null) => (await sql(
    "INSERT INTO posts_v2(user_id, generated_content, post_status, linkedin_post_urn, schedule_at) VALUES ($1,'content',$2,$3,$4) RETURNING id",
    [user, status, urn, status === "scheduled" ? future : null]))[0].id;
  const state = async id => (await sql("SELECT * FROM posts_v2 WHERE id=$1", [id]))[0];
  const generations = [];
  class FakeSDK {
    constructor({apiKey}) {
      const create = async body => {
        generations.push({ apiKey, body });
        if (body.model === "unavailable") throw { status: 404, message: apiKey };
        return { choices: [{ message: { content: "text" } }], content: [{type:"text",text:"text"}], text: "text" };
      };
      this.chat = { completions: { create } };
      this.messages = { create };
      this.models = { generateContent: create };
    }
  }
  for (const sdk of ["openai","groq-sdk","@anthropic-ai/sdk"]) mock.module(sdk, { defaultExport: FakeSDK });
  mock.module("@google/genai", { namedExports: { GoogleGenAI: FakeSDK } });
  const { deletePostService: remove, publishStoredPost } = await import("../dist/modules/post/services/post.service.js");
  const urn = "urn:li:ugcPost:12345";
  let calls = 0;
  let status = 204;
  axios.defaults.adapter = async config => {
    calls++;
    assert.equal(config.headers.Authorization, "Bearer test-token");
    if (config.method === "post") return { status: 201, data: { id: urn } };
    assert.equal(config.url, "https://api.linkedin.com/rest/posts/" + encodeURIComponent(urn));
    assert.equal(config.headers["LinkedIn-Version"], "202611");
    assert.equal(config.headers["X-RestLi-Method"], "DELETE");
    if (status !== 204) throw new axios.AxiosError("private", "ERR", config, null, status ? { status, data: { message: "private" } } : undefined);
    return { status };
  };
  test("draft, scheduled cancellation, stale jobs and ownership", async () => {
    for (const kind of ["draft", "scheduled"]) {
      const id = await post(kind);
      await sql("insert into draft_tokens(post_id,token_hash,expires_at) values($1,$2,$3)", [id, randomUUID(), future]);
      await assert.rejects(remove(id, other.id), { status: 404 });
      await remove(id, user);
      assert.equal((await state(id)).post_status, "deleted");
      assert.equal((await state(id)).schedule_at, null);
      assert.equal((await sql("select used from draft_tokens where post_id=$1", [id]))[0].used, true);
      assert.equal(await publishStoredPost(id, { queued: true }), undefined);
    }
    assert.equal(calls, 0);
  });
  test("missing ID, expired credentials, invalid URN and no ownership are safe", async () => {
    await sql("insert into linkedin_oauth_token(user_id,google_id) values ($1,'account')", [user]);
    await sql("insert into linkedin_tokens(user_id,access_token,expires_at) values($1,$2,$3)", [user, encrypt("test-token", user),new Date(Date.now()-3600000)]);
    const id = await post("published", urn);
    await assert.rejects(remove(id, user), /Reconnect/);
    await sql("update linkedin_tokens set expires_at=$1", [future]);
    await assert.rejects(remove(id, other.id), { status: 404 });
    for (const value of [null, "urn:li:activity:123", "urn%3Ali%3Ashare%3A1"]) {
      const target = await post("published", value);
      await assert.rejects(remove(target, user), { status: 409 });
      assert.equal((await state(target)).deleted_at, null);
    }
    assert.equal(calls, 0);
  });
  test("provider errors never leak or mark posts deleted, including ambiguous 404", async () => {
    const id = await post("published", urn);
    for (const [remote, local] of [[401,409],[403,403],[404,409],[429,429],[426,502],[0,503],[500,502],[400,409]]) {
      status = remote;
      await assert.rejects(remove(id,user), e => e.status === local && !/private|test-token/.test(e.message));
      assert.equal((await state(id)).deleted_at, null);
    }
    status = 204;
    await remove(id, user);
    assert.ok((await state(id)).deleted_at);
  });
  test("review publication persists the URN and idempotent remote 204 allows local deletion", async () => {
    const id = await post("draft");
    await sql("insert into draft_tokens(post_id,token_hash,expires_at) values($1,'review',$2)", [id, future]);
    await publishStoredPost(id, { draftTokenHash: "review" });
    assert.equal((await state(id)).linkedin_post_urn, urn);
    await remove(id, user);
    assert.equal((await state(id)).post_status, "deleted");
  });

  mock.module("../dist/jobs/workers/v2/email.worker.js", {});
  const queued = [];
  for (const [name, key] of [["v1/email","emailQueue"],["v2/email","emailQueueV2"]]) {
    mock.module(`../dist/jobs/queues/${name}.queue.js`, { namedExports: { [key]: { add: async (...args) => queued.push(args) } } });
  }
  mock.module("../dist/config/redis.js", { defaultExport: { get: async () => null, set: async () => {}, del: async () => {} } });
  const { saveSessions } = await import("../dist/modules/auth/utils/auth.utils.js");
  const { refreshToken, logout, terminateOther } = await import("../dist/modules/auth/controllers/v1/auth.controller.js");
  const { loginWithPassword } = await import("../dist/modules/auth/controllers/v2/auth.controller.js");
  const { verifyTwoFactorLogin } = await import("../dist/modules/auth/controllers/v2/two-fa.controller.js");
  const { requireToken } = await import("../dist/shared/middlewares/auth.middleware.js");
  function browser(cookies = {}) {
    const session = { save(cb) { cb(); }, destroy(cb) { cb(); } };
    const req = { cookies, session, headers: { "user-agent": "test" }, body: {} };
    const res = {
      cookies, statusCode: 200, status(code) { this.statusCode = code; return this; },
      json(body) { this.body = body; return this; }, redirect(url) { this.url = url; },
      cookie(name, value, options) {
        assert.ok(options.httpOnly && options.maxAge > 0 && options.path === "/");
        assert.equal(options.secure, env.NODE_ENV === "production");
        assert.equal(options.sameSite, options.secure ? "none" : "lax");
        cookies[name] = value;
      },
      clearCookie(name) { delete cookies[name]; },
    };
    return { req, res, call: fn => fn(req,res) };
  }
  async function permitted(cookies) {
    let allowed = false;
    const { req, res } = browser(cookies);
    await requireToken(req,res,() => { allowed = true; });
    return allowed;
  }
  const sessionRows = () => sql("select * from sessions where user_id=$1",[user]);
  test("simultaneous logins serialize, page reload and tab reopen share one session", async () => {
    const clients = [browser(),browser()];
    const results = await Promise.all(clients.map(c => saveSessions(owner,c.req,c.res)));
    assert.equal(results.filter(r => r.hasActiveSession).length, 1);
    assert.equal((await sessionRows()).length, 1);
    const cookies = clients.find(c => c.res.cookies.sid).res.cookies;
    for (let i = 0; i < 3; i++) assert.ok(await permitted({...cookies}));
    assert.equal((await sessionRows())[0].session_id, cookies.sid);
    const conflict = clients.find(c => !c.res.cookies.sid);
    await conflict.call(terminateOther);
    assert.ok(!await permitted(cookies));
    assert.ok(await permitted(conflict.res.cookies));
    assert.equal((await browser(cookies).call(refreshToken)).statusCode,401);
    await conflict.call(logout);
    assert.equal((await sessionRows()).length,0);
    assert.deepEqual(conflict.res.cookies,{});
  });
  test("expired access, concurrent refresh, invalid refresh, expired row, production cookies", async () => {
    env.NODE_ENV = "production";
    const c = browser();
    await saveSessions(owner,c.req,c.res);
    delete c.req.cookies.access_token;
    assert.ok(!await permitted(c.req.cookies));
    const clients = [browser({...c.req.cookies}),browser({...c.req.cookies})];
    await Promise.all(clients.map(tab => tab.call(refreshToken)));
    assert.deepEqual(clients.map(tab => tab.res.statusCode).sort(), [200,401]);
    assert.ok(await permitted(clients.find(t => t.res.statusCode === 200).req.cookies));
    await sql("update sessions set refresh_token='invalid'");
    const invalid = browser({sid:(await sessionRows())[0].session_id});
    assert.equal((await invalid.call(refreshToken)).statusCode,401);
    assert.equal((await sessionRows()).length,0);
    await saveSessions(owner,c.req,c.res);
    await sql("update sessions set expires_at=$1",[new Date(Date.now()-3600000)]);
    assert.equal((await saveSessions(owner,c.req,c.res)).hasActiveSession,false);
    await c.call(logout);
    env.NODE_ENV = "test";
  });
  test("password, 2FA and conflict authorization remain separate", async () => {
    const { default: argon } = await import("argon2");
    const { generateSecret, generate } = await import("otplib");
    const secret = generateSecret();
    const password = randomUUID();
    await sql("insert into user_password(user_id,password) values($1,$2)", [user,await argon.hash(password)]);
    const first = browser();
    first.req.body = { email: owner.email, password };
    await first.call(loginWithPassword);
    assert.ok(await permitted(first.req.cookies));
    await sql("insert into two_fa_schema(user_id,two_factor_enabled,two_factor_secret) values($1,true,$2)",[user,secret]);
    const c = browser();
    c.req.body = first.req.body;
    await c.call(loginWithPassword);
    assert.ok(c.res.body.is2Fa);
    c.req.session.pendingUserId = user;
    assert.equal((await c.call(terminateOther)).statusCode,403);
    assert.ok(await permitted(first.req.cookies));
    c.req.body = { type:"totp", token:await generate({secret}) };
    await c.call(verifyTwoFactorLogin);
    assert.ok(c.res.body.hasActiveSession);
    await c.call(terminateOther);
    assert.ok(await permitted(c.req.cookies));
    assert.ok(!await permitted(first.req.cookies));
    await c.call(logout);
  });

  const providers = { openai: "gpt-4o-mini", gemini: "gemini-2.0-flash-lite", claude: "claude-haiku-4-5-20251001", groq: "openai/gpt-oss-20b" };
  test("additive migration preserves all 19 tables, ciphertext and custom selections", async () => {
    for (const name of Object.keys(providers)) {
      const [{id}] = await sql("insert into users(name,email) values($1,$2) returning id",[name,name+"@example.org"]);
      await sql("insert into keys(user_id,ai_key_type,ai_api_key) values($1,$2,$3)",[id,name,encrypt("fixture-"+name,id)]);
    }
    await sql("insert into user_schedule(user_id) values($1)",[user]);
    await sql("insert into user_preferences(user_id) values($1)",[user]);
    await sql("insert into sessions(session_id,user_id,refresh_token,expires_at) values('fixture',$1,'test',$2)",[other.id,future]);
    const tables = await sql("select tablename from pg_tables where schemaname='public' order by tablename");
    assert.equal(tables.length,19);
    const snapshot = async () => Promise.all(tables.map(({tablename}) =>
      sql(`select to_jsonb(t)-'model_name' as row from "${tablename}" t order by 1`)));
    const before = await snapshot();
    const migration = readFileSync("drizzle/0001_content_model.sql","utf8");
    await sql(migration);
    assert.deepEqual(await snapshot(),before);
    for (const row of await sql("select * from keys")) {
      assert.equal(row.model_name,providers[row.ai_key_type]);
      assert.equal(decrypt(row.ai_api_key,row.user_id),"fixture-"+row.ai_key_type);
    }
    await sql("update keys set model_name='custom' where ai_key_type='openai'");
    await sql(migration);
    assert.equal((await sql("select model_name from keys where ai_key_type='openai'"))[0].model_name,"custom");
  });

  const { saveKeys, getApiKey, discoverModels } = await import("../dist/modules/user/controllers/v1/keys.controller.js");
  const { generateContent } = await import("../dist/modules/automation/services/v1/content-generation.service.js");
  const { contentGenerationService } = await import("../dist/modules/automation/services/v2/content-generation.service.js");
  const { generatePostContent } = await import("../dist/modules/post/services/post.service.js");
  const request = async (handler, body, id = user) => {
    const client = browser();
    Object.assign(client.req,{body,user:{id}});
    await client.call(handler);
    return client.res;
  };
  const keyRow = async () => (await sql("select * from keys where user_id=$1",[user]))[0];
  const fixture = "test-secret-" + randomUUID();
  const chosen = { openai:"gpt-5-mini",gemini:"gemini-flash",claude:"claude-test",groq:"openai/text" };
  let providerFailure;
  const linkedInMock = axios.defaults.adapter;
  test("model listing, pagination, safe validation and stored credentials for all four providers", async () => {
    axios.defaults.adapter = async config => {
      if (config.url.includes("linkedin.com")) return linkedInMock(config);
      const provider = config.url.includes("googleapis") ? "gemini" : config.url.includes("anthropic") ? "claude" : config.url.includes("groq") ? "groq" : "openai";
      const auth = config.headers.get("x-goog-api-key") ?? config.headers.get("x-api-key") ?? config.headers.Authorization?.slice(7);
      assert.equal(config.method,"get");
      assert.ok(config.timeout > 0 && !config.url.includes(fixture));
      assert.ok(auth === fixture || auth === fixture+"2");
      if (providerFailure) throw new axios.AxiosError(fixture,"ERR",config,null,{status:providerFailure,data:{message:fixture}});
      const id = decodeURIComponent(config.url.split("/models/")[1] ?? "");
      const record = id => provider === "gemini" ? { name:"models/"+id, supportedGenerationMethods: ["generateContent"] } : { id };
      if (id) return {data:record(id)};
      const items = [record(chosen[provider]),record("image-only"),record("whisper-large"),record("embedding")];
      if (provider === "gemini") return {data:config.params.pageToken ? {models:items} : {models:[{name:"models/other",supportedGenerationMethods:["embedContent"]}],nextPageToken:"next"}};
      if (provider === "claude" && !config.params.after_id) return {data:{data:[],has_more:true,last_id:"next"}};
      return {data:{data:items}};
    };
    for (const [aiProvider, modelName] of Object.entries(chosen)) {
      const list = await request(discoverModels,{aiProvider,aiApiKey:fixture});
      assert.deepEqual(list.body.data.models,[modelName]);
      assert.equal((await request(saveKeys,{aiProvider,aiApiKey:fixture,modelName})).statusCode,200);
      const saved = await keyRow();
      assert.equal(decrypt(saved.ai_api_key,user),fixture);
      assert.notEqual(saved.ai_api_key,fixture);
      const view = await request(getApiKey,{});
      assert.ok(!JSON.stringify(view.body).includes(fixture));
      assert.equal(view.body.data.modelName,modelName);
      assert.equal((await request(discoverModels,{aiProvider})).statusCode,200);
      assert.equal((await request(discoverModels,{aiProvider},other.id)).statusCode,400);
      assert.equal((await request(saveKeys,{aiProvider,modelName:"custom-id"})).statusCode,200);
      assert.equal((await keyRow()).ai_api_key,saved.ai_api_key);
      assert.equal((await request(saveKeys,{aiProvider,aiApiKey:fixture+"2"})).statusCode,200);
      assert.equal((await keyRow()).model_name,"custom-id");
      assert.equal((await request(saveKeys,{aiProvider,modelName:"embedding-only"})).statusCode,422);
      assert.equal((await keyRow()).model_name,"custom-id");
    }
    assert.equal(generations.length,0);
  });
  test("credential, permission, rate, unavailable model and temporary errors redact secrets", async () => {
    for (const [remote, expected] of [[401,422],[403,403],[404,422],[429,429],[500,503]]) {
      providerFailure = remote;
      const response = await request(saveKeys,{aiProvider:"groq",modelName:"bad"});
      assert.equal(response.statusCode,expected);
      assert.ok(!JSON.stringify(response.body).includes(fixture));
    }
    providerFailure = undefined;
    assert.equal((await keyRow()).model_name,"custom-id");
    assert.equal((await request(saveKeys,{aiProvider:"openai",modelName:"gpt-5-mini"})).statusCode,400);
  });
  test("both content paths pass chosen IDs and preserve historical defaults without fallback", async () => {
    const encrypted = encrypt(fixture,user);
    for (const [name, id] of Object.entries(chosen)) {
      for (const run of [model => generateContent("topic",1,name,encrypted,user,model),
        model => contentGenerationService("prompt",name,encrypted,user,model)]) {
        assert.equal(await run(id),"text");
        const { body, apiKey } = generations.at(-1);
        assert.equal(apiKey,fixture);
        assert.equal(body.model,id);
        if (name === "openai") assert.ok(body.max_completion_tokens === 300 && !("temperature" in body));
        await run(null);
        assert.equal(generations.at(-1).body.model,providers[name]);
        const before = generations.length;
        await assert.rejects(run("unavailable"),/Choose another text model/);
        assert.equal(generations.length,before+1);
      }
    }
  });
  test("actual manual controllers, V1 cron and both generation workers use the saved selection", async () => {
    const workers = new Map();
    const failures = new Map();
    const cron = [];
    class Worker {
      constructor(name,run) { this.name = name; workers.set(name,run); }
      on(event,handler) { if (event === "failed") failures.set(this.name,handler); }
    }
    mock.module("bullmq",{namedExports:{Worker}});
    mock.module("node-cron",{defaultExport:{schedule:(_,fn)=>{cron.push(fn);return {on(){}};}}});
    mock.module("../dist/jobs/queues/v1/post-generation.queue.js",{namedExports:{postQueue:{add:async (...args)=>queued.push(args)}}});
    const { startSchedular } = await import("../dist/jobs/schedulers/v1/post-generation.cron.js");
    await import("../dist/jobs/workers/v1/post-generation.worker.js");
    await import("../dist/jobs/workers/v2/draft.worker.js");
    const { generateManualPost } = await import("../dist/modules/post/controllers/v1/post.controller.js");
    const { generatePost } = await import("../dist/modules/post/controllers/v2/generate.controller.js");
    const [{id:topicId}] = await sql("insert into topics(user_id,topic_name,expiry_till) values($1,'topic',$2) returning id",[user,future]);
    await sql("insert into scheduler(user_id,topic_id,cron_time,next_run_time,schedule_option,hour,minute) values($1,$2,'0 9 * * *',now()-interval '1 day','daily',9,0)",[user,topicId]);
    await sql("insert into user_persona(user_id,focus,goal) values($1,'test','test')",[user]);
    await sql("insert into writing_style(user_id) values($1)",[user]);
    assert.equal((await request(generateManualPost,{topicId})).body.content,"text");
    assert.equal((await request(generatePost,{})).body.content,"text");
    await startSchedular();
    await cron[0]();
    const job = queued.find(([name])=>name==="generate-post");
    assert.equal(job[1].modelName,"custom-id");
    await workers.get("post-generation")({data:job[1]});
    await workers.get("draft-generation-v2")({data:{user_id:user}});
    assert.ok(queued.some(([name])=>name==="post_success"));
    assert.ok(queued.some(([name])=>name==="review_draft"));
    assert.deepEqual(generations.slice(-4).map(g=>g.body.model),Array(4).fill("custom-id"));

    const { ModelError } = await import("../dist/integrations/ai/models.js");
    for (const [name,data] of [["post-generation",job[1]],["draft-generation-v2",{user_id:user}]]) {
      await failures.get(name)({data, attemptsMade:3, opts:{attempts:3}},new ModelError(422,"Change your model"));
      assert.equal(queued.at(-1)[1].type,"generation_failed");
    }
    assert.equal((await sql("select post_status from posts where user_id=$1",[user]))[0].post_status,"posted");

    for (const [file, key] of [["auto-publish","autoPublishQueue"],["user-insights","insightsQueue"]]) {
      mock.module(`../dist/jobs/queues/v2/${file}.queue.js`,{namedExports:{[key]:{add:async (...args)=>queued.push(args)}}});
    }
    const { startScheduledPublishCron } = await import("../dist/jobs/schedulers/v2/scheduled-publish.cron.js");
    await import("../dist/jobs/workers/v2/auto-publish.worker.js");
    await startScheduledPublishCron();
    for (const cancel of [true,false]) {
      const id = await post("scheduled");
      await sql("update posts_v2 set schedule_at=now()-interval '1 day' where id=$1",[id]);
      await cron.at(-1)();
      const scheduled = queued.find(([name,data]) => name==="scheduled_publish" && data.post_id===id);
      if (cancel) await remove(id,user);
      const beforeCalls = calls;
      await workers.get("auto-publish-v2")({data:scheduled[1]});
      assert.equal(calls,beforeCalls+(cancel ? 0 : 1));
      assert.equal((await state(id)).post_status,cancel ? "deleted" : "published");
    }
  });

  test("one-time backup codes and expired refresh JWTs", async () => {
    const code = randomUUID();
    await sql("insert into backup_codes(user_id,codes,used) values($1,$2,false)",[user,createHash("sha256").update(code).digest("hex")]);
    const c = browser();
    c.req.session.twoFactorUserId = user;
    c.req.body = {type:"backup",token:code};
    await c.call(verifyTwoFactorLogin);
    assert.ok(c.res.body.success);
    assert.equal((await sql("select * from backup_codes where user_id=$1",[user])).length,0);
    const {default:jwt} = await import("jsonwebtoken");
    const expired = jwt.sign({id:user},env.JWT_REFRESH_SECRET,{expiresIn:-3600});
    await sql("update sessions set refresh_token=$1 where user_id=$2",[expired,user]);
    assert.ok(!await permitted(c.req.cookies));
    assert.equal((await c.call(refreshToken)).statusCode,401);
    assert.equal((await sessionRows()).length,0);
  });

  test("Google V1/V2 and LinkedIn V1 require state, respect 2FA and restore through V1 refresh", async () => {
    // These indexes exist in the TypeScript schemas but predate the migration journal fix.
    // Apply only in the disposable fixture, separately from the migration test.
    await sql("create unique index on google_oauth_token(user_id)");
    await sql("create unique index on linkedin_oauth_token(user_id)");
    mock.module("../dist/integrations/identity/google/google.strategy.js", { namedExports: {
      oauthClient: {}, scopes: [], getGoogleUser: async () => ({ ...owner, id: "google-member" }),
    } });
    const google1 = await import("../dist/modules/auth/controllers/v1/google.controller.js");
    const google2 = await import("../dist/modules/auth/controllers/v2/google.controller.js");
    const linked = await import("../dist/modules/auth/controllers/v1/linkedin.controller.js");
    const connect = await import("../dist/modules/auth/controllers/v1/connect-linkedin.controller.js");
    axios.defaults.adapter = async config => {
      if (config.url.endsWith("/accessToken")) return { data:{access_token:"test-token",expires_in:3600} };
      assert.ok(config.url.endsWith("/userinfo"));
      return { data:{...owner,sub:"account"} };
    };
    const login = async (fn, state) => {
      const c = browser();
      c.req.query = { state, code: "test" };
      c.req.url = "/callback?code=test&state="+state;
      c.req.session.oauthState = "valid";
      await c.call(fn);
      return c;
    };
    for (const fn of [google1.googleCallback,google2.googleCallback,linked.linkedinCallback]) {
      const invalid = await login(fn,"invalid");
      assert.ok(!invalid.req.cookies.sid && !invalid.req.session.twoFactorUserId);
      await sql("update two_fa_schema set two_factor_enabled=true where user_id=$1",[user]);
      const challenge = await login(fn,"valid");
      assert.ok(challenge.res.url.endsWith("/auth/2fa/verify"),fn.name+" "+challenge.res.url);
      assert.ok(!challenge.req.cookies.sid);
      await sql("update two_fa_schema set two_factor_enabled=false where user_id=$1",[user]);
      const first = await login(fn,"valid");
      assert.ok(await permitted(first.req.cookies));
      const second = await login(fn,"valid");
      assert.ok(second.res.url.endsWith("/auth/active-session"));
      assert.equal((await first.call(refreshToken)).statusCode,200);
      assert.ok(await permitted(first.req.cookies));
      await first.call(logout);
    }
    const c = browser();
    c.req.query = { state:"valid",code:"test" };
    Object.assign(c.req.session,{oauthState:"valid",pendingUserId:user});
    await c.call(connect.linkedinConnectCallback);
    assert.match(c.res.url,/connected/);
    assert.equal((await sql("select * from linkedin_tokens where user_id=$1",[user])).length,1);
  });
});
