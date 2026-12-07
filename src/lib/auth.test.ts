import { describe, expect, it } from "vitest";
import { signSession, verifySession } from "./auth";

describe("session jwt", () => {
  it("round-trips a valid session", async () => {
    const token = await signSession({ userId: "u1", email: "a@b.com" });
    expect(token.split(".")).toHaveLength(3);
    expect(await verifySession(token)).toEqual({ userId: "u1", email: "a@b.com" });
  });

  it("rejects tampered tokens", async () => {
    const token = await signSession({ userId: "u1", email: "a@b.com" });
    const [h, , s] = token.split(".");
    const forged = Buffer.from(JSON.stringify({ userId: "admin", email: "x@y.z" })).toString("base64url");
    expect(await verifySession(`${h}.${forged}.${s}`)).toBeNull();
  });

  it("rejects garbage", async () => {
    expect(await verifySession("not-a-jwt")).toBeNull();
  });
});
