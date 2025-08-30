import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import ProductCard from "@/components/delivery/product-card";
import DeliveryLoginModal from "@/components/modals/delivery-login-modal";
import ExchangeModal from "@/components/modals/exchange-modal";
import type { Product } from "@shared/schema";

export default function DeliveryCatalog() {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showExchangeModal, setShowExchangeModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [loggedInDeliverer, setLoggedInDeliverer] = useState<any>(null);
  const [showHistory, setShowHistory] = useState(false);
  
  const queryClient = useQueryClient();

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products/active"],
  });

  const { data: delivererTransactions = [] } = useQuery<any[]>({
    queryKey: ["/api/deliverers", loggedInDeliverer?.id, "transactions"],
    enabled: !!loggedInDeliverer,
  });

  const handleExchange = (product: Product) => {
    setSelectedProduct(product);
    if (loggedInDeliverer) {
      setShowExchangeModal(true);
    } else {
      setShowLoginModal(true);
    }
  };

  const handleLoginSuccess = (deliverer: any) => {
    setLoggedInDeliverer(deliverer);
    setShowLoginModal(false);
    if (selectedProduct) {
      setShowExchangeModal(true);
    }
  };

  const handleLogout = () => {
    setLoggedInDeliverer(null);
    setShowHistory(false);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                <i className="fas fa-exchange-alt text-primary-foreground"></i>
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Loja de Pontos</h1>
                <p className="text-sm text-muted-foreground">
                  Troque seus pontos por produtos incríveis
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              {loggedInDeliverer && (
                <div className="text-right">
                  <p className="text-sm font-medium text-foreground">{loggedInDeliverer.name}</p>
                  <div className="flex space-x-3 text-xs">
                    <span className="text-blue-600">
                      <i className="fas fa-coins mr-1"></i>
                      {loggedInDeliverer.commonPoints} pontos comuns
                    </span>
                    <span className="text-yellow-600">
                      <i className="fas fa-star mr-1"></i>
                      {loggedInDeliverer.goldPoints} pontos gold
                    </span>
                  </div>
                </div>
              )}
              {loggedInDeliverer ? (
                <div className="flex space-x-2">
                  <Button 
                    onClick={() => setShowHistory(!showHistory)}
                    variant="outline"
                    size="sm"
                    data-testid="button-history"
                  >
                    <i className="fas fa-history mr-2"></i>
                    Histórico
                  </Button>
                  <Button 
                    onClick={handleLogout}
                    variant="outline"
                    size="sm"
                    data-testid="button-logout"
                  >
                    <i className="fas fa-sign-out-alt mr-2"></i>
                    Sair
                  </Button>
                </div>
              ) : (
                <Button 
                  onClick={() => setShowLoginModal(true)}
                  data-testid="button-delivery-login"
                >
                  <i className="fas fa-user mr-2"></i>
                  Entrar
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* User Points Info */}
      {loggedInDeliverer && (
        <div className="container mx-auto px-4 py-4">
          <Card className="bg-gradient-to-r from-blue-50 to-yellow-50 border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">Seus Pontos</h3>
                  <div className="flex space-x-6">
                    <div className="flex items-center space-x-2">
                      <i className="fas fa-coins text-blue-600"></i>
                      <span className="text-lg font-bold text-blue-600" data-testid="text-my-common-points">
                        {loggedInDeliverer.commonPoints.toLocaleString()} Pontos Comuns
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <i className="fas fa-star text-yellow-600"></i>
                      <span className="text-lg font-bold text-yellow-600" data-testid="text-my-gold-points">
                        {loggedInDeliverer.goldPoints.toLocaleString()} Pontos Gold
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Transaction History */}
      {loggedInDeliverer && showHistory && (
        <div className="container mx-auto px-4 py-4">
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Meu Histórico de Trocas</h3>
              {delivererTransactions.length === 0 ? (
                <div className="text-center py-8">
                  <i className="fas fa-history text-4xl text-muted-foreground mb-4"></i>
                  <p className="text-muted-foreground">Nenhuma troca realizada ainda</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="text-left py-3 px-4 text-muted-foreground font-medium">Produto</th>
                        <th className="text-left py-3 px-4 text-muted-foreground font-medium">Pontos Usados</th>
                        <th className="text-left py-3 px-4 text-muted-foreground font-medium">Tipo</th>
                        <th className="text-left py-3 px-4 text-muted-foreground font-medium">Data</th>
                      </tr>
                    </thead>
                    <tbody>
                      {delivererTransactions.map((transaction: any, index: number) => (
                        <tr key={transaction.id || index} className="border-b">
                          <td className="py-3 px-4 text-foreground" data-testid={`text-transaction-product-${index}`}>
                            {transaction.product?.name || 'Produto não encontrado'}
                          </td>
                          <td className="py-3 px-4 text-foreground" data-testid={`text-transaction-points-${index}`}>
                            {transaction.pointsUsed?.toLocaleString()} pts
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                              transaction.pointType === 'gold' 
                                ? 'bg-yellow-100 text-yellow-800' 
                                : 'bg-blue-100 text-blue-800'
                            }`} data-testid={`text-transaction-type-${index}`}>
                              <i className={`fas ${transaction.pointType === 'gold' ? 'fa-star' : 'fa-coins'} mr-1`}></i>
                              {transaction.pointType === 'gold' ? 'Gold' : 'Comuns'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-muted-foreground" data-testid={`text-transaction-date-${index}`}>
                            {new Date(transaction.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Products Catalog */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-2">
            {showHistory ? "Produtos Disponíveis (Use os botões acima para navegar)" : "Produtos Disponíveis"}
          </h2>
          <p className="text-muted-foreground">
            Escolha os produtos que deseja trocar por seus pontos
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-card rounded-xl border shadow-sm overflow-hidden">
                <div className="w-full h-56 bg-muted animate-pulse"></div>
                <div className="p-6">
                  <div className="h-6 bg-muted rounded mb-3 animate-pulse"></div>
                  <div className="h-4 bg-muted rounded mb-4 animate-pulse"></div>
                  <div className="space-y-3 mb-6">
                    <div className="h-12 bg-muted rounded animate-pulse"></div>
                    <div className="h-12 bg-muted rounded animate-pulse"></div>
                  </div>
                  <div className="h-12 bg-muted rounded animate-pulse"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product: Product) => (
              <ProductCard
                key={product.id}
                product={product}
                onExchange={handleExchange}
              />
            ))}
          </div>
        )}

        {!isLoading && products.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-gift text-2xl text-muted-foreground"></i>
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Nenhum produto disponível
            </h3>
            <p className="text-muted-foreground">
              Novos produtos serão adicionados em breve.
            </p>
          </div>
        )}
      </main>

      {/* Modals */}
      <DeliveryLoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {selectedProduct && loggedInDeliverer && (
        <ExchangeModal
          isOpen={showExchangeModal}
          onClose={() => {
            setShowExchangeModal(false);
            setSelectedProduct(null);
          }}
          product={selectedProduct}
          deliverer={loggedInDeliverer}
          onExchangeSuccess={() => {
            setShowExchangeModal(false);
            setSelectedProduct(null);
            // Refresh deliverer data to update points
            if (loggedInDeliverer) {
              fetch(`/api/auth/deliverer/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ cpf: loggedInDeliverer.cpf })
              })
              .then(res => res.json())
              .then(data => {
                if (data.success) {
                  setLoggedInDeliverer(data.deliverer);
                }
              });
              
              // Invalidate transactions cache to refresh history
              queryClient.invalidateQueries({ 
                queryKey: ["/api/deliverers", loggedInDeliverer.id, "transactions"] 
              });
              queryClient.invalidateQueries({ 
                queryKey: ["/api/products/active"] 
              });
            }
          }}
        />
      )}
    </div>
  );
}