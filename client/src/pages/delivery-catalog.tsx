import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import ProductCard from "@/components/delivery/product-card";
import DeliveryLoginModal from "@/components/modals/delivery-login-modal";
import ExchangeModal from "@/components/modals/exchange-modal";
import type { Product } from "@shared/schema";

export default function DeliveryCatalog() {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showExchangeModal, setShowExchangeModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [loggedInDeliverer, setLoggedInDeliverer] = useState<any>(null);

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products/active"],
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
            <Button 
              onClick={() => setShowLoginModal(true)}
              data-testid="button-delivery-login"
            >
              <i className="fas fa-user mr-2"></i>
              {loggedInDeliverer ? loggedInDeliverer.name : "Entrar"}
            </Button>
          </div>
        </div>
      </header>

      {/* Products Catalog */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-2">Produtos Disponíveis</h2>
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
            // Refresh deliverer data
            setLoggedInDeliverer(null);
          }}
        />
      )}
    </div>
  );
}
