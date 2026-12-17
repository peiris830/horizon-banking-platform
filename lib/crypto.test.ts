import { randomBytes } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { decrypt, encrypt } from "./crypto";

const SECRET = "access-sandbox-00000000-0000-0000-0000-000000000000";

describe("encrypt / decrypt", () => {
    beforeEach(() => vi.stubEnv("ENCRYPTION_KEY", randomBytes(32).toString("base64")));
    afterEach(() => vi.unstubAllEnvs());

    it("round-trips and never stores the plain text", () => {
        const stored = encrypt(SECRET);
        expect(stored.startsWith("v1.")).toBe(true);
        expect(stored).not.toContain(SECRET);
        expect(decrypt(stored)).toBe(SECRET);
    });

    it("gives a different result each time (random IV)", () => {
        expect(encrypt(SECRET)).not.toBe(encrypt(SECRET));
    });

    it("rejects a tampered value", () => {
        const [version, iv, tag, data] = encrypt(SECRET).split(".");
        const flipped = (data[0] === "A" ? "B" : "A") + data.slice(1);
        expect(() => decrypt([version, iv, tag, flipped].join("."))).toThrow();
    });

    it("can't be read with a different key", () => {
        const stored = encrypt(SECRET);
        vi.stubEnv("ENCRYPTION_KEY", randomBytes(32).toString("base64"));
        expect(() => decrypt(stored)).toThrow();
    });

    it("rejects values in an unknown format", () => {
        expect(() => decrypt(SECRET)).toThrow("Unrecognised encrypted value.");
    });

    it("requires a 32-byte key", () => {
        vi.stubEnv("ENCRYPTION_KEY", randomBytes(16).toString("base64"));
        expect(() => encrypt(SECRET)).toThrow("32 bytes");
        vi.stubEnv("ENCRYPTION_KEY", "");
        expect(() => encrypt(SECRET)).toThrow("ENCRYPTION_KEY is not set");
    });
});
