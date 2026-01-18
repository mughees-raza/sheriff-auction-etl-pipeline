import {
  pgTable,
  text,
  numeric,
  timestamp,
  jsonb,
  serial,
  varchar,
} from "drizzle-orm/pg-core";

export const sales = pgTable("sales", {
  id: serial("id").primaryKey(),
  sheriff: varchar("sheriff", { length: 255 }).notNull(),
  courtCase: varchar("court_case", { length: 255 }).notNull(),
  salesDate: timestamp("sales_date", { withTimezone: true }).notNull(),
  plaintiff: text("plaintiff").notNull(),
  defendant: text("defendant").notNull(),
  address: text("address").notNull(),
  description: text("description"),
  priors: text("priors"),
  attorney: text("attorney"),
  approxJudgment: numeric("approx_judgment", { precision: 12, scale: 2 }),
  approxUpset: numeric("approx_upset", { precision: 12, scale: 2 }),
  upsetAmount: numeric("upset_amount", { precision: 12, scale: 2 }),
  deed: text("deed"),
  deedAddress: text("deed_address"),
  propertyNote: text("property_note"),
  parcel: varchar("parcel", { length: 255 }),
  startingBid: numeric("starting_bid", { precision: 12, scale: 2 }),
  appraised: numeric("appraised", { precision: 12, scale: 2 }),
  others: jsonb("others").$type<string[] | null>(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export type SaleRecord = typeof sales.$inferSelect;
export type NewSaleRecord = typeof sales.$inferInsert;
