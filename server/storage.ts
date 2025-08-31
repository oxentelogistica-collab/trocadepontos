import { deliverers, products, transactions, uploadHistory, users, type Deliverer, type InsertDeliverer, type Product, type InsertProduct, type Transaction, type InsertTransaction, type UploadHistory, type InsertUploadHistory, type User, type InsertUser } from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, like, sql } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Deliverers
  getDeliverers(): Promise<Deliverer[]>;
  getDelivererById(id: string): Promise<Deliverer | undefined>;
  getDelivererByCpf(cpf: string): Promise<Deliverer | undefined>;
  getDelivererByName(name: string): Promise<Deliverer | undefined>;
  createDeliverer(deliverer: InsertDeliverer): Promise<Deliverer>;
  updateDeliverer(id: string, updates: Partial<InsertDeliverer>): Promise<Deliverer>;
  updateDelivererPoints(id: string, commonPoints?: number, goldPoints?: number): Promise<Deliverer>;

  // Products
  getProducts(): Promise<Product[]>;
  getActiveProducts(): Promise<Product[]>;
  getProductById(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product>;
  deleteProduct(id: string): Promise<void>;

  // Transactions
  getTransactions(): Promise<(Transaction & { deliverer: Deliverer; product: Product })[]>;
  getTransactionsByDeliverer(delivererId: string): Promise<(Transaction & { product: Product })[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;

  // Upload History
  getUploadHistory(): Promise<UploadHistory[]>;
  createUploadHistory(upload: InsertUploadHistory): Promise<UploadHistory>;

  // Statistics
  getStatistics(): Promise<{
    totalDeliverers: number;
    totalProducts: number;
    totalTransactions: number;
    totalPointsDistributed: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getDeliverers(): Promise<Deliverer[]> {
    return await db.select().from(deliverers).orderBy(desc(deliverers.createdAt));
  }

  async getDelivererById(id: string): Promise<Deliverer | undefined> {
    const [deliverer] = await db.select().from(deliverers).where(eq(deliverers.id, id));
    return deliverer || undefined;
  }

  async getDelivererByCpf(cpf: string): Promise<Deliverer | undefined> {
    const [deliverer] = await db.select().from(deliverers).where(eq(deliverers.cpf, cpf));
    return deliverer || undefined;
  }

  async getDelivererByName(name: string): Promise<Deliverer | undefined> {
    // Try exact match first
    let [deliverer] = await db.select().from(deliverers).where(eq(deliverers.name, name));
    
    if (!deliverer) {
      // Try normalized comparison - remove extra spaces and convert to uppercase
      const normalizedSearchName = name.trim().toUpperCase().replace(/\s+/g, ' ');
      
      // Get all deliverers and find by normalized name
      const allDeliverers = await db.select().from(deliverers);
      deliverer = allDeliverers.find(d => 
        d.name.trim().toUpperCase().replace(/\s+/g, ' ') === normalizedSearchName
      ) || undefined;
    }
    
    return deliverer || undefined;
  }

  async createDeliverer(insertDeliverer: InsertDeliverer): Promise<Deliverer> {
    const [deliverer] = await db
      .insert(deliverers)
      .values({
        ...insertDeliverer,
        updatedAt: new Date(),
      })
      .returning();
    return deliverer;
  }

  async updateDeliverer(id: string, updates: Partial<InsertDeliverer>): Promise<Deliverer> {
    const [deliverer] = await db
      .update(deliverers)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(deliverers.id, id))
      .returning();
    return deliverer;
  }

  async updateDelivererPoints(id: string, commonPoints?: number, goldPoints?: number): Promise<Deliverer> {
    const updates: any = { updatedAt: new Date() };
    if (commonPoints !== undefined) updates.commonPoints = commonPoints;
    if (goldPoints !== undefined) updates.goldPoints = goldPoints;

    const [deliverer] = await db
      .update(deliverers)
      .set(updates)
      .where(eq(deliverers.id, id))
      .returning();
    return deliverer;
  }

  async getProducts(): Promise<Product[]> {
    return await db.select().from(products).orderBy(desc(products.createdAt));
  }

  async getActiveProducts(): Promise<Product[]> {
    return await db.select().from(products).where(and(eq(products.isActive, true), sql`quantity > 0`)).orderBy(desc(products.createdAt));
  }

  async getProductById(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || undefined;
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const [product] = await db
      .insert(products)
      .values(insertProduct)
      .returning();
    return product;
  }

  async updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product> {
    const [product] = await db
      .update(products)
      .set(updates)
      .where(eq(products.id, id))
      .returning();
    return product;
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  async getTransactions(): Promise<(Transaction & { deliverer: Deliverer; product: Product })[]> {
    return await db
      .select({
        id: transactions.id,
        delivererId: transactions.delivererId,
        productId: transactions.productId,
        pointType: transactions.pointType,
        pointsUsed: transactions.pointsUsed,
        status: transactions.status,
        createdAt: transactions.createdAt,
        deliverer: deliverers,
        product: products,
      })
      .from(transactions)
      .innerJoin(deliverers, eq(transactions.delivererId, deliverers.id))
      .innerJoin(products, eq(transactions.productId, products.id))
      .orderBy(desc(transactions.createdAt));
  }

  async getTransactionsByDeliverer(delivererId: string): Promise<(Transaction & { product: Product })[]> {
    return await db
      .select({
        id: transactions.id,
        delivererId: transactions.delivererId,
        productId: transactions.productId,
        pointType: transactions.pointType,
        pointsUsed: transactions.pointsUsed,
        status: transactions.status,
        createdAt: transactions.createdAt,
        product: products,
      })
      .from(transactions)
      .innerJoin(products, eq(transactions.productId, products.id))
      .where(eq(transactions.delivererId, delivererId))
      .orderBy(desc(transactions.createdAt));
  }

  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const [transaction] = await db
      .insert(transactions)
      .values(insertTransaction)
      .returning();
    return transaction;
  }

  async getUploadHistory(): Promise<UploadHistory[]> {
    return await db.select().from(uploadHistory).orderBy(desc(uploadHistory.createdAt));
  }

  async createUploadHistory(insertUploadHistory: InsertUploadHistory): Promise<UploadHistory> {
    const [upload] = await db
      .insert(uploadHistory)
      .values(insertUploadHistory)
      .returning();
    return upload;
  }

  async getStatistics(): Promise<{
    totalDeliverers: number;
    totalProducts: number;
    totalTransactions: number;
    totalPointsDistributed: number;
  }> {
    const [delivererCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(deliverers);

    const [productCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(products)
      .where(eq(products.isActive, true));

    const [transactionCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(transactions);

    const [pointsSum] = await db
      .select({ total: sql<number>`sum(common_points + gold_points)` })
      .from(deliverers);

    return {
      totalDeliverers: delivererCount.count || 0,
      totalProducts: productCount.count || 0,
      totalTransactions: transactionCount.count || 0,
      totalPointsDistributed: pointsSum.total || 0,
    };
  }
}

export const storage = new DatabaseStorage();
