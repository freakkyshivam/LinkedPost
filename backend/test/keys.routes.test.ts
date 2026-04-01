import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import app from "../src/app.js";

 
vi.mock("../src/middlewares/requireToken.js", () => ({
  requireToken: (req: any, res: any, next: any) => {
    req.user = { id: "test-user" };
    next();
  },
}));

// ✅ Mock DB
const mockDb = {
  select: vi.fn(),
  insert: vi.fn(),
  update: vi.fn(),
};

vi.mock("../src/db/db.js", () => ({
  default: mockDb,
}));

describe("Keys API (easy version)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // =====================
  // ✅ ADD KEYS
  // =====================

  it("add keys success", async () => {
    mockDb.select.mockReturnValue({
      from: () => ({
        where: async () => [], // no existing keys
      }),
    });

    mockDb.insert.mockReturnValue({
      values: async () => {},
    });

    const res = await request(app)
      .post("/api/user/keys")
      .send({
        linkedinApiKey: "linkedin-key",
        aiApiKey: "openai-key",
        aiProvider: "openai",
      });

    expect(res.status).toBe(201);
  });

  it("add keys - already exists", async () => {
    mockDb.select.mockReturnValue({
      from: () => ({
        where: async () => [{ id: 1 }],
      }),
    });

    const res = await request(app)
      .post("/api/user/keys") // ✅ fixed double slash
      .send({
        linkedinApiKey: "key",
        aiApiKey: "key",
        aiProvider: "openai",
      });

    expect(res.status).toBe(209);
  });

  it("add keys - validation error", async () => {
    mockDb.select.mockReturnValue({
      from: () => ({
        where: async () => [],
      }),
    });

    const res = await request(app)
      .post("/api/user/keys")
      .send({
        linkedinApiKey: "",
        aiApiKey: "",
        aiProvider: "openai",
      });

    expect(res.status).toBe(400);
  });

  // =====================
  // ✅ GET KEYS
  // =====================

  it("get keys success", async () => {
    mockDb.select.mockReturnValue({
      from: () => ({
        where: () => ({
          limit: async () => [
            {
              ai_api_key_masked: "****123",
              linkedin_api_key_masked: "****456",
              ai_key_type: "openai",
            },
          ],
        }),
      }),
    });

    const res = await request(app).get("/api/user/keys");

    expect(res.status).toBe(200);
  });

  it("get keys - not found", async () => {
    mockDb.select.mockReturnValue({
      from: () => ({
        where: () => ({
          limit: async () => [],
        }),
      }),
    });

    const res = await request(app).get("/api/user/keys");

    expect(res.status).toBe(203);
  });

  // =====================
  // ✅ UPDATE KEYS
  // =====================

  it("update keys success", async () => {
    mockDb.update.mockReturnValue({
      set: () => ({
        where: async () => {},
      }),
    });

    const res = await request(app)
      .patch("/api/user/keys")
      .send({
        linkedinApiKey: "new-key",
      });

    expect(res.status).toBe(200);
  });

  it("update keys - invalid data", async () => {
    const res = await request(app)
      .patch("/api/user/keys") // ✅ fixed route
      .send({
        aiProvider: "wrong-provider",
      });

    expect(res.status).toBe(400);
  });
});