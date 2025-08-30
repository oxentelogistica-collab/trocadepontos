import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import type { Product } from "@shared/schema";

export default function TransactionHistory() {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("all");

  const { data: transactions = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/transactions"],
  });

  const { data: products = [] } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const filteredTransactions = transactions.filter((transaction: any) => {
    if (selectedProduct && selectedProduct !== "all" && transaction.product.id !== selectedProduct) return false;
    if (dateFrom && new Date(transaction.createdAt) < new Date(dateFrom)) return false;
    if (dateTo && new Date(transaction.createdAt) > new Date(dateTo)) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Histórico de Trocas</h2>
        <p className="text-muted-foreground">Visualize todas as transações realizadas no sistema</p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="dateFrom" className="text-sm font-medium">
                Data Inicial
              </Label>
              <Input
                id="dateFrom"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="mt-2"
                data-testid="input-date-from"
              />
            </div>
            <div>
              <Label htmlFor="dateTo" className="text-sm font-medium">
                Data Final
              </Label>
              <Input
                id="dateTo"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="mt-2"
                data-testid="input-date-to"
              />
            </div>
            <div>
              <Label className="text-sm font-medium">Produto</Label>
              <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                <SelectTrigger className="mt-2" data-testid="select-product-filter">
                  <SelectValue placeholder="Todos os produtos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os produtos</SelectItem>
                  {products.map((product: any) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button 
                className="w-full"
                onClick={() => {
                  // Filter is automatically applied through state
                }}
                data-testid="button-filter"
              >
                Filtrar
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* History Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted">
                <tr>
                  <th className="text-left py-3 px-6 text-muted-foreground font-medium">Data/Hora</th>
                  <th className="text-left py-3 px-6 text-muted-foreground font-medium">Entregador</th>
                  <th className="text-left py-3 px-6 text-muted-foreground font-medium">Produto</th>
                  <th className="text-left py-3 px-6 text-muted-foreground font-medium">Pontos Utilizados</th>
                  <th className="text-left py-3 px-6 text-muted-foreground font-medium">Tipo</th>
                  <th className="text-left py-3 px-6 text-muted-foreground font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center">
                      <div className="animate-pulse">Carregando transações...</div>
                    </td>
                  </tr>
                ) : filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-muted-foreground">
                      Nenhuma transação encontrada
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((transaction: any) => (
                    <tr key={transaction.id} className="border-b hover:bg-muted/50" data-testid={`row-transaction-${transaction.id}`}>
                      <td className="py-4 px-6 text-foreground">
                        {new Date(transaction.createdAt).toLocaleString()}
                      </td>
                      <td className="py-4 px-6">
                        <div>
                          <p className="font-medium text-foreground" data-testid={`text-deliverer-name-${transaction.id}`}>
                            {transaction.deliverer.name}
                          </p>
                          <p className="text-xs text-muted-foreground" data-testid={`text-deliverer-cpf-${transaction.id}`}>
                            {transaction.deliverer.cpf}
                          </p>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-foreground" data-testid={`text-product-name-${transaction.id}`}>
                        {transaction.product.name}
                      </td>
                      <td className="py-4 px-6 font-medium" data-testid={`text-points-used-${transaction.id}`}>
                        <span className={transaction.pointType === "gold" ? "text-yellow-600" : "text-blue-600"}>
                          {transaction.pointsUsed.toLocaleString()}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                          transaction.pointType === "gold"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-blue-100 text-blue-800"
                        }`} data-testid={`text-point-type-${transaction.id}`}>
                          <i className={`fas ${transaction.pointType === "gold" ? "fa-star" : "fa-coins"} mr-1`}></i>
                          {transaction.pointType === "gold" ? "Gold" : "Comum"}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                          transaction.status === "completed"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`} data-testid={`text-status-${transaction.id}`}>
                          {transaction.status === "completed" ? "Concluída" : "Falhou"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          {/* Pagination placeholder */}
          {filteredTransactions.length > 0 && (
            <div className="p-6 border-t flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Mostrando {filteredTransactions.length} resultados
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
