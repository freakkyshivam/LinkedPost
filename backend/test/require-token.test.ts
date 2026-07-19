import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../src/app.js";

 
vi.mock("../src/db/db.js", () => ({
  default: {
    select: () => ({
      from: () => ({
        where: async () => [
          {
            sid: "valid-session",
            expires_at: new Date(Date.now() + 1000 * 60), // not expired
          },
        ],
      }),
    }),
  },
}));

describe("requireToken middleware", () => {

  beforeEach(() => {
    vi.clearAllMocks();
  });

 
  it("should return 401 when token is missing", async () => {
    const res = await request(app)
      .get("/api/v1/user/me")
      .set("Cookie", ["sid=valid-session"]);

    expect(res.status).toBe(401);
    expect(res.body.msg).toBe("Token is missing");
  });

 
  it("should return 401 when session id is missing", async () => {
    const token = jwt.sign(
      { id: "test", email: "test@test.com" },
      process.env.JWT_ACCESS_SECRET!
    );

    const res = await request(app)
      .get("/api/v1/user/me")
      .set("Cookie", [`access_token=${token}`]);

    expect(res.status).toBe(401);
    expect(res.body.msg).toBe("Session id is missing");
  });
 
  it("should return 401 with invalid token", async () => {
    const res = await request(app)
      .get("/api/v1/user/me")
      .set("Cookie", [
        "access_token=invalid-token",
        "sid=valid-session",
      ]);

    expect(res.status).toBe(401);
    expect(res.body.msg).toBe("Invalid token");
  });

 
  it("should return 401 with expired token", async () => {
    const token = jwt.sign(
      { id: "test", email: "test@test.com" },
      process.env.JWT_ACCESS_SECRET!,
      { expiresIn: "0s" } // immediately expired
    );

    const res = await request(app)
      .get("/api/v1/user/me")
      .set("Cookie", [
        `access_token=${token}`,
        "sid=valid-session",
      ]);

    expect(res.status).toBe(401);
    expect(res.body.msg).toBe("Token expired");
  });

  
  it("should pass with valid token and session", async () => {
    const token = jwt.sign(
      { id: "test", email: "test@test.com" },
      process.env.JWT_ACCESS_SECRET!,
      { expiresIn: "1h" }
    );

    const res = await request(app)
      .get("/api/v1/user/me")
      .set("Cookie", [
        `access_token=${token}`,
        "sid=valid-session",
      ]);

    expect(res.status).not.toBe(401);
  });
});