import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import multer from "multer";
import bcrypt from "bcrypt";
import { insertDelivererSchema, insertProductSchema, insertTransactionSchema } from "@shared/schema";
import { z } from "zod";
import * as XLSX from "xlsx";
import { readFileSync } from "fs";
import { formatCpf } from "@shared/utils";

const upload = multer({ dest: "uploads/" });

export async function registerRoutes(app: Express): Promise<Server> {
  // Admin authentication
  app.post("/api/auth/admin/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (username === "vsilva27" && password === "Vs85023653") {
        res.json({ success: true, user: { username: "vsilva27", role: "admin" } });
      } else {
        res.status(401).json({ message: "Credenciais inválidas" });
      }
    } catch (error) {
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  // Deliverer authentication
  app.post("/api/auth/deliverer/login", async (req, res) => {
    try {
      const { cpf } = req.body;
      const deliverer = await storage.getDelivererByCpf(cpf);
      
      if (!deliverer) {
        res.status(404).json({ message: "CPF não encontrado no sistema" });
        return;
      }

      res.json({ 
        success: true, 
        deliverer: {
          id: deliverer.id,
          name: deliverer.name,
          cpf: deliverer.cpf,
          commonPoints: deliverer.commonPoints,
          goldPoints: deliverer.goldPoints,
        }
      });
    } catch (error) {
      res.status(500).json({ message: "Erro interno do servidor" });
    }
  });

  // Get statistics
  app.get("/api/statistics", async (req, res) => {
    try {
      const stats = await storage.getStatistics();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar estatísticas" });
    }
  });

  // Deliverers routes
  app.get("/api/deliverers", async (req, res) => {
    try {
      const deliverersList = await storage.getDeliverers();
      res.json(deliverersList);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar entregadores" });
    }
  });

  app.post("/api/deliverers", async (req, res) => {
    try {
      const validatedData = insertDelivererSchema.parse(req.body);
      
      // Check if deliverer already exists
      const existing = await storage.getDelivererByCpf(validatedData.cpf);
      if (existing) {
        res.status(400).json({ message: "Entregador com este CPF já existe" });
        return;
      }

      const deliverer = await storage.createDeliverer({
        ...validatedData,
        commonPoints: 0,
        goldPoints: 0,
      });
      
      res.json(deliverer);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ 
          message: "Dados inválidos", 
          errors: error.errors 
        });
      } else {
        res.status(500).json({ message: "Erro ao criar entregador" });
      }
    }
  });

  app.post("/api/deliverers/upload", upload.single("file"), async (req, res) => {
    try {
      console.log("Upload request received", req.file);
      
      if (!req.file) {
        res.status(400).json({ message: "Nenhum arquivo enviado" });
        return;
      }

      console.log("File info:", req.file.path, req.file.originalname);

      console.log("Using XLSX to read file:", req.file.path);
      // Use readFileSync + XLSX.read for ES modules compatibility
      const fileBuffer = readFileSync(req.file.path);
      const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const data = XLSX.utils.sheet_to_json(worksheet);
      
      console.log("Parsed data:", data);

      let processedCount = 0;
      let errorCount = 0;
      const errors: string[] = [];

      for (const row of data as any[]) {
        try {
          const name = row.Nome || row.name;
          const cpf = row.CPF || row.cpf || row.Cpf;

          if (!name || !cpf) {
            errorCount++;
            errors.push(`Linha com dados incompletos: Nome=${name}, CPF=${cpf}`);
            continue;
          }

          // Format CPF to standard pattern XXX.XXX.XXX-XX
          const formattedCpf = formatCpf(cpf);
          
          // Check if deliverer already exists
          const existing = await storage.getDelivererByCpf(formattedCpf);
          
          if (existing) {
            // Update existing deliverer
            await storage.updateDeliverer(existing.id, { name });
          } else {
            // Create new deliverer
            await storage.createDeliverer({
              name,
              cpf: formattedCpf,
              commonPoints: 0,
              goldPoints: 0,
            });
          }

          processedCount++;
        } catch (error) {
          errorCount++;
          errors.push(`Erro ao processar: ${error}`);
        }
      }

      // Save upload history
      await storage.createUploadHistory({
        fileName: req.file.originalname,
        uploadType: "deliverers",
        processedCount,
        errorCount,
        status: errorCount > 0 ? "completed" : "completed",
      });

      res.json({
        success: true,
        message: `Upload concluído: ${processedCount} processados, ${errorCount} erros`,
        processedCount,
        errorCount,
        errors,
      });
    } catch (error: any) {
      console.error("Deliverers upload error:", error);
      res.status(500).json({ message: "Erro ao processar arquivo", error: error.message });
    }
  });

  app.put("/api/deliverers/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { name, cpf } = req.body;

      if (!name || !cpf) {
        res.status(400).json({ message: "Nome e CPF são obrigatórios" });
        return;
      }

      // Format CPF to standard pattern
      const formattedCpf = formatCpf(cpf);

      // Check if CPF already exists for another deliverer
      const existing = await storage.getDelivererByCpf(formattedCpf);
      if (existing && existing.id !== id) {
        res.status(400).json({ message: "CPF já está em uso por outro entregador" });
        return;
      }

      const updatedDeliverer = await storage.updateDeliverer(id, { 
        name, 
        cpf: formattedCpf 
      });

      if (!updatedDeliverer) {
        res.status(404).json({ message: "Entregador não encontrado" });
        return;
      }

      res.json(updatedDeliverer);
    } catch (error) {
      res.status(500).json({ message: "Erro ao atualizar entregador" });
    }
  });

  app.post("/api/deliverers/:id/gold-points", async (req, res) => {
    try {
      const { id } = req.params;
      const { points } = req.body;

      const deliverer = await storage.getDelivererById(id);
      if (!deliverer) {
        res.status(404).json({ message: "Entregador não encontrado" });
        return;
      }

      const updatedDeliverer = await storage.updateDelivererPoints(
        id,
        deliverer.commonPoints,
        deliverer.goldPoints + points
      );

      res.json(updatedDeliverer);
    } catch (error) {
      res.status(500).json({ message: "Erro ao adicionar pontos gold" });
    }
  });

  app.post("/api/deliverers/:id/common-points", async (req, res) => {
    try {
      const { id } = req.params;
      const { points } = req.body;

      const deliverer = await storage.getDelivererById(id);
      if (!deliverer) {
        res.status(404).json({ message: "Entregador não encontrado" });
        return;
      }

      const updatedDeliverer = await storage.updateDelivererPoints(
        id,
        deliverer.commonPoints + points,
        deliverer.goldPoints
      );

      res.json(updatedDeliverer);
    } catch (error) {
      res.status(500).json({ message: "Erro ao adicionar pontos comuns" });
    }
  });

  // Points upload
  app.post("/api/points/upload", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        res.status(400).json({ message: "Nenhum arquivo enviado" });
        return;
      }

      console.log("Using XLSX to read points file:", req.file.path);
      // Use readFileSync + XLSX.read for ES modules compatibility
      const fileBuffer = readFileSync(req.file.path);
      const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const data = XLSX.utils.sheet_to_json(worksheet);

      let processedCount = 0;
      let errorCount = 0;
      const errors: string[] = [];

      console.log("Processing", data.length, "rows from points file");
      console.log("First row columns:", Object.keys(data[0] || {}));
      console.log("Sample first 3 rows:", data.slice(0, 3));
      
      for (const row of data as any[]) {
        try {
          const name = row.Nome || row.name || row.NOME;
          
          // Try multiple possible column names for points
          const rawPoints = row.Pontos || row.pontos || row.PONTOS || 
                           row.points || row.Points || row.POINTS ||
                           row.Pontua || row.pontua || row.PONTUA ||
                           row.Valor || row.valor || row.VALOR ||
                           row.Score || row.score || row.SCORE;
          
          const points = parseInt(rawPoints || "0");

          console.log(`Processing row: Nome="${name}", RawPoints="${rawPoints}", ParsedPoints="${points}"`);

          if (!name || isNaN(points)) {
            errorCount++;
            errors.push(`Linha com dados inválidos: Nome=${name}, Pontos=${points}`);
            continue;
          }

          const deliverer = await storage.getDelivererByName(name);
          
          if (!deliverer) {
            errorCount++;
            errors.push(`Entregador não encontrado: "${name}"`);
            console.log(`Deliverer not found: "${name}"`);
            continue;
          }

          console.log(`Found deliverer: ${deliverer.name}, adding ${points} points (current: ${deliverer.commonPoints})`);
          
          const updatedDeliverer = await storage.updateDelivererPoints(
            deliverer.id,
            deliverer.commonPoints + points,
            deliverer.goldPoints
          );

          console.log(`Updated ${deliverer.name}: ${deliverer.commonPoints} -> ${updatedDeliverer.commonPoints}`);
          processedCount++;
        } catch (error) {
          errorCount++;
          errors.push(`Erro ao processar: ${error}`);
          console.error("Error processing row:", error);
        }
      }

      await storage.createUploadHistory({
        fileName: req.file.originalname,
        uploadType: "points",
        processedCount,
        errorCount,
        status: "completed",
      });

      res.json({
        success: true,
        message: `Upload concluído: ${processedCount} processados, ${errorCount} erros`,
        processedCount,
        errorCount,
        errors,
      });
    } catch (error) {
      res.status(500).json({ message: "Erro ao processar arquivo" });
    }
  });

  // Products routes
  app.get("/api/products", async (req, res) => {
    try {
      const products = await storage.getProducts();
      res.json(products);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar produtos" });
    }
  });

  app.get("/api/products/active", async (req, res) => {
    try {
      const products = await storage.getActiveProducts();
      res.json(products);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar produtos ativos" });
    }
  });

  app.post("/api/products", async (req, res) => {
    try {
      const productData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(productData);
      res.json(product);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Dados inválidos", errors: error.errors });
      } else {
        res.status(500).json({ message: "Erro ao criar produto" });
      }
    }
  });

  app.put("/api/products/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = insertProductSchema.partial().parse(req.body);
      
      const product = await storage.updateProduct(id, updates);
      res.json(product);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Dados inválidos", errors: error.errors });
      } else {
        res.status(500).json({ message: "Erro ao atualizar produto" });
      }
    }
  });

  app.delete("/api/products/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteProduct(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Erro ao excluir produto" });
    }
  });

  // Transactions routes
  app.get("/api/transactions", async (req, res) => {
    try {
      const transactionsList = await storage.getTransactions();
      res.json(transactionsList);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar transações" });
    }
  });

  app.post("/api/transactions", async (req, res) => {
    try {
      const { delivererId, productId, pointType } = req.body;

      // Get deliverer and product
      const deliverer = await storage.getDelivererById(delivererId);
      const product = await storage.getProductById(productId);

      if (!deliverer || !product) {
        res.status(404).json({ message: "Entregador ou produto não encontrado" });
        return;
      }

      // Check if deliverer has sufficient points
      const pointsCost = pointType === "gold" ? product.goldPointsCost : product.commonPointsCost;
      const currentPoints = pointType === "gold" ? deliverer.goldPoints : deliverer.commonPoints;

      if (currentPoints < pointsCost) {
        res.status(400).json({ message: "Saldo insuficiente para realizar esta troca" });
        return;
      }

      // Check if product has quantity available
      if (product.quantity <= 0) {
        res.status(400).json({ message: "Produto sem estoque disponível" });
        return;
      }

      // Create transaction
      const transaction = await storage.createTransaction({
        delivererId,
        productId,
        pointType: pointType as "common" | "gold",
        pointsUsed: pointsCost,
        status: "completed",
      });

      // Update deliverer points
      if (pointType === "gold") {
        await storage.updateDelivererPoints(
          delivererId,
          deliverer.commonPoints,
          deliverer.goldPoints - pointsCost
        );
      } else {
        await storage.updateDelivererPoints(
          delivererId,
          deliverer.commonPoints - pointsCost,
          deliverer.goldPoints
        );
      }

      // Update product quantity
      await storage.updateProduct(productId, {
        quantity: product.quantity - 1,
      });

      res.json({ success: true, transaction });
    } catch (error) {
      res.status(500).json({ message: "Erro ao processar transação" });
    }
  });

  // Get deliverer transactions
  app.get("/api/deliverers/:id/transactions", async (req, res) => {
    try {
      const { id } = req.params;
      const delivererTransactions = await storage.getTransactionsByDeliverer(id);
      res.json(delivererTransactions);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar histórico do entregador" });
    }
  });

  // Upload history
  app.get("/api/upload-history", async (req, res) => {
    try {
      const history = await storage.getUploadHistory();
      res.json(history);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar histórico de uploads" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
