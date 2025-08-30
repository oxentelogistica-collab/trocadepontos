import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const deliverers = pgTable("deliverers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  cpf: varchar("cpf", { length: 14 }).notNull().unique(),
  commonPoints: integer("common_points").notNull().default(0),
  goldPoints: integer("gold_points").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  imageUrl: text("image_url"),
  commonPointsCost: integer("common_points_cost").notNull(),
  goldPointsCost: integer("gold_points_cost").notNull(),
  quantity: integer("quantity").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const transactions = pgTable("transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  delivererId: varchar("deliverer_id").notNull().references(() => deliverers.id),
  productId: varchar("product_id").notNull().references(() => products.id),
  pointType: varchar("point_type", { enum: ["common", "gold"] }).notNull(),
  pointsUsed: integer("points_used").notNull(),
  status: varchar("status", { enum: ["completed", "failed"] }).notNull().default("completed"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const uploadHistory = pgTable("upload_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fileName: text("file_name").notNull(),
  uploadType: varchar("upload_type", { enum: ["deliverers", "points"] }).notNull(),
  processedCount: integer("processed_count").notNull().default(0),
  errorCount: integer("error_count").notNull().default(0),
  status: varchar("status", { enum: ["completed", "failed", "processing"] }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const deliverersRelations = relations(deliverers, ({ many }) => ({
  transactions: many(transactions),
}));

export const productsRelations = relations(products, ({ many }) => ({
  transactions: many(transactions),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  deliverer: one(deliverers, {
    fields: [transactions.delivererId],
    references: [deliverers.id],
  }),
  product: one(products, {
    fields: [transactions.productId],
    references: [products.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertDelivererSchema = createInsertSchema(deliverers).pick({
  name: true,
  cpf: true,
  commonPoints: true,
  goldPoints: true,
});

export const insertProductSchema = createInsertSchema(products).pick({
  name: true,
  description: true,
  imageUrl: true,
  commonPointsCost: true,
  goldPointsCost: true,
  quantity: true,
  isActive: true,
});

export const insertTransactionSchema = createInsertSchema(transactions).pick({
  delivererId: true,
  productId: true,
  pointType: true,
  pointsUsed: true,
  status: true,
});

export const insertUploadHistorySchema = createInsertSchema(uploadHistory).pick({
  fileName: true,
  uploadType: true,
  processedCount: true,
  errorCount: true,
  status: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Deliverer = typeof deliverers.$inferSelect;
export type InsertDeliverer = z.infer<typeof insertDelivererSchema>;

export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;

export type UploadHistory = typeof uploadHistory.$inferSelect;
export type InsertUploadHistory = z.infer<typeof insertUploadHistorySchema>;
