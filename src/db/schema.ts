import {
  boolean,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const guests = pgTable("guests", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  phone: text("phone").notNull().default(""),
  targetType: text("target_type").notNull().default("phone"), // "phone" | "link"
  targetUrl: text("target_url"),
  groupName: text("group_name").notNull().default("Tamu Undangan"),
  tableNumber: text("table_number"),
  seatNumber: text("seat_number"),
  qrToken: text("qr_token").notNull().unique(),
  waSent: boolean("wa_sent").notNull().default(false),
  waSentAt: timestamp("wa_sent_at", { withTimezone: true }),
  waSentBy: text("wa_sent_by"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const rsvpWishes = pgTable("rsvp_wishes", {
  id: uuid("id").defaultRandom().primaryKey(),
  guestId: uuid("guest_id").references(() => guests.id, {
    onDelete: "set null",
  }),
  guestName: text("guest_name").notNull(),
  attendance: text("attendance").notNull(), // "hadir" | "tidak_hadir" | "masih_ragu"
  guestCount: integer("guest_count").notNull().default(1),
  message: text("message").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const invitationSettings = pgTable("invitation_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export type GuestRecord = typeof guests.$inferSelect;
export type NewGuestRecord = typeof guests.$inferInsert;
export type RsvpWishRecord = typeof rsvpWishes.$inferSelect;
export type NewRsvpWishRecord = typeof rsvpWishes.$inferInsert;
