import { boolean, integer, bigint, pgTable, text, timestamp, index, uniqueIndex, check } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// Tables required by Better Auth (user, session, account, verification, rateLimit).
// The object keys below must match Better Auth's model and field names.

export const user = pgTable("user", {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    email: text("email").notNull().unique(),
    emailVerified: boolean("email_verified").notNull().default(false),
    image: text("image"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const session = pgTable(
    "session",
    {
        id: text("id").primaryKey(),
        expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
        token: text("token").notNull().unique(),
        createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
        updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
        ipAddress: text("ip_address"),
        userAgent: text("user_agent"),
        userId: text("user_id")
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),
    },
    (table) => [index("session_user_id_idx").on(table.userId)]
);

export const account = pgTable(
    "account",
    {
        id: text("id").primaryKey(),
        accountId: text("account_id").notNull(),
        providerId: text("provider_id").notNull(),
        userId: text("user_id")
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),
        accessToken: text("access_token"),
        refreshToken: text("refresh_token"),
        idToken: text("id_token"),
        accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
        refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
        scope: text("scope"),
        password: text("password"),
        createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
        updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
    },
    (table) => [index("account_user_id_idx").on(table.userId)]
);

export const verification = pgTable(
    "verification",
    {
        id: text("id").primaryKey(),
        identifier: text("identifier").notNull(),
        value: text("value").notNull(),
        expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
        createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
        updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [index("verification_identifier_idx").on(table.identifier)]
);

export const rateLimit = pgTable("rate_limit", {
    id: text("id").primaryKey(),
    key: text("key").notNull().unique(),
    count: integer("count").notNull(),
    lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

// A bank connection made through Plaid Link (Plaid calls it an "Item").
// access_token is encrypted with lib/crypto.ts and must never be sent to the browser.
export const bankItem = pgTable(
    "bank_item",
    {
        id: text("id").primaryKey(),
        userId: text("user_id")
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),
        plaidItemId: text("plaid_item_id").notNull().unique(),
        accessToken: text("access_token").notNull(),
        institutionId: text("institution_id"),
        institutionName: text("institution_name"),
        createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
        updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [index("bank_item_user_id_idx").on(table.userId)]
);

// A simulated money transfer between two Horizon users. No real money moves, and
// Plaid's balances are unchanged: this table is the only record of it.
export const transfer = pgTable(
    "transfer",
    {
        id: text("id").primaryKey(),
        senderId: text("sender_id")
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),
        recipientId: text("recipient_id")
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),
        // Account ids are only unique per user (demo accounts share ids), so each side
        // keeps its own account id plus a name snapshot for display.
        sourceAccountId: text("source_account_id").notNull(),
        sourceAccountName: text("source_account_name").notNull(),
        recipientAccountId: text("recipient_account_id").notNull(),
        recipientAccountName: text("recipient_account_name").notNull(),
        // Whole cents, so amounts never pick up floating-point rounding errors.
        amountCents: integer("amount_cents").notNull(),
        note: text("note"),
        status: text("status").notNull().default("completed"),
        // Sent by the form with each submission, so a double-click can't send twice.
        idempotencyKey: text("idempotency_key").notNull(),
        createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
        index("transfer_sender_id_idx").on(table.senderId, table.createdAt),
        index("transfer_recipient_id_idx").on(table.recipientId, table.createdAt),
        uniqueIndex("transfer_sender_idempotency_key_idx").on(table.senderId, table.idempotencyKey),
        check("transfer_amount_positive", sql`${table.amountCents} > 0`),
        check("transfer_not_to_self", sql`${table.senderId} <> ${table.recipientId}`),
    ]
);
