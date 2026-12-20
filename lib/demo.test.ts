import { describe, expect, it } from "vitest";
import { DEMO_EMAIL_DOMAIN, isDemoEmail } from "@/lib/demo";

describe("isDemoEmail", () => {
    it("recognises demo account emails", () => {
        expect(isDemoEmail(`demo-123@${DEMO_EMAIL_DOMAIN}`)).toBe(true);
        expect(isDemoEmail(`DEMO-123@${DEMO_EMAIL_DOMAIN.toUpperCase()}`)).toBe(true);
    });

    it("ignores other emails, including look-alike domains", () => {
        expect(isDemoEmail("demo.alex@horizon-demo.com")).toBe(false);
        expect(isDemoEmail(`someone@evil${DEMO_EMAIL_DOMAIN}`)).toBe(false);
    });
});
