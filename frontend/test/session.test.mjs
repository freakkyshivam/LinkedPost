import { test, after } from "node:test";
import assert from "node:assert/strict";
import axios from "axios";
import { createServer } from "vite";

const vite = await createServer({ server: { middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true } });
after(() => vite.close());
globalThis.window = new EventTarget();
let lock = Promise.resolve();
Object.defineProperty(navigator, "locks", { value: {
  request: (_, task) => { const running = lock.then(task); lock = running.catch(() => {}); return running; },
}});
let valid = false;
let canRefresh = true;
let rotations = 0;
axios.defaults.adapter = async config => {
  if (config.url.endsWith("/refresh")) {
    rotations++;
    if (canRefresh) valid = true;
  }
  if (!valid) throw new axios.AxiosError("Unauthorized", "401", config, null, { status: 401 });
  return { status: 200, data: { data: { id: "existing" } }, config };
};
const { authService } = await vite.ssrLoadModule("/src/features/auth/services/auth.service.ts");
const { api } = await vite.ssrLoadModule("/src/lib/api.ts");
test("startup after access expiry, simultaneous requests, then page reopen", async () => {
  const [user] = await Promise.all([authService.getSession(), api.get("/api/v2/posts"), authService.getSession()]);
  assert.equal(user.id, "existing");
  assert.equal((await authService.getSession()).id, "existing");
  assert.equal(rotations, 1);
});
test("separate tabs coordinate a shared cookie rotation through Web Locks", async () => {
  const tab = await vite.ssrLoadModule("/src/lib/api.ts?tab=second");
  assert.notEqual(tab.api, api);
  valid = false;
  const before = rotations;
  await Promise.all([api.get("/api/v2/user/me"), tab.api.get("/api/v2/user/me")]);
  assert.equal(rotations, before + 1);
});

test("invalid refresh ends once without recursive retries or login redirects", async () => {
  const before = rotations;
  valid = canRefresh = false;
  assert.equal(await authService.getSession(), null);
  assert.equal(rotations, before + 1);
  await assert.rejects(api.post("/api/v2/auth/login"));
  assert.equal(rotations, before + 1);
});
