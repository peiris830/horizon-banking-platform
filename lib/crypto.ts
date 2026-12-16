import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

// AES-256-GCM: encrypts and authenticates, so a tampered value fails to decrypt.
// Stored format: "v1.<iv>.<auth tag>.<ciphertext>", each part base64url.
const ALGORITHM = "aes-256-gcm";
const VERSION = "v1";

const getKey = () => {
    const encoded = process.env.ENCRYPTION_KEY;
    if (!encoded) {
        throw new Error("ENCRYPTION_KEY is not set. Generate one with: openssl rand -base64 32");
    }
    const key = Buffer.from(encoded, "base64");
    if (key.length !== 32) {
        throw new Error("ENCRYPTION_KEY must be 32 bytes, base64-encoded.");
    }
    return key;
};

export const encrypt = (plaintext: string) => {
    const iv = randomBytes(12);
    const cipher = createCipheriv(ALGORITHM, getKey(), iv);
    const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
    const tag = cipher.getAuthTag();
    return [VERSION, iv, tag, ciphertext].map((part) => (typeof part === "string" ? part : part.toString("base64url"))).join(".");
};

export const decrypt = (stored: string) => {
    const [version, iv, tag, ciphertext] = stored.split(".");
    if (version !== VERSION || !iv || !tag || !ciphertext) {
        throw new Error("Unrecognised encrypted value.");
    }
    const decipher = createDecipheriv(ALGORITHM, getKey(), Buffer.from(iv, "base64url"));
    decipher.setAuthTag(Buffer.from(tag, "base64url"));
    return Buffer.concat([decipher.update(Buffer.from(ciphertext, "base64url")), decipher.final()]).toString("utf8");
};
