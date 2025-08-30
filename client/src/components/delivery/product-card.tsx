import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Product } from "@shared/schema";

interface ProductCardProps {
  product: Product;
  onExchange: (product: Product) => void;
}

export default function ProductCard({ product, onExchange }: ProductCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow" data-testid={`card-product-${product.id}`}>
      {product.imageUrl ? (
        <img 
          src={product.imageUrl} 
          alt={product.name}
          className="w-full h-56 object-cover"
        />
      ) : (
        <div className="w-full h-56 bg-muted flex items-center justify-center">
          <i className="fas fa-image text-4xl text-muted-foreground"></i>
        </div>
      )}
      <CardContent className="p-6">
        <h3 className="text-xl font-semibold text-foreground mb-3" data-testid={`text-product-title-${product.id}`}>
          {product.name}
        </h3>
        <p className="text-muted-foreground mb-4 line-clamp-2">
          {product.description}
        </p>
        
        <div className="space-y-3 mb-6">
          <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <i className="fas fa-coins text-blue-600"></i>
              <span className="text-sm font-medium text-blue-800">Pontos Comuns</span>
            </div>
            <span className="text-lg font-bold text-blue-600" data-testid={`text-common-points-${product.id}`}>
              {product.commonPointsCost.toLocaleString()} pts
            </span>
          </div>
          <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <i className="fas fa-star text-yellow-600"></i>
              <span className="text-sm font-medium text-yellow-800">Pontos Gold</span>
            </div>
            <span className="text-lg font-bold text-yellow-600" data-testid={`text-gold-points-${product.id}`}>
              {product.goldPointsCost.toLocaleString()} pts
            </span>
          </div>
        </div>
        
        <div className="mb-4">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <i className="fas fa-box text-gray-600"></i>
              <span className="text-sm font-medium text-gray-700">Quantidade</span>
            </div>
            <span className="text-lg font-bold text-gray-700" data-testid={`text-quantity-${product.id}`}>
              {product.quantity}
            </span>
          </div>
        </div>
        
        {product.quantity > 0 ? (
          <Button 
            className="w-full"
            onClick={() => onExchange(product)}
            data-testid={`button-exchange-${product.id}`}
          >
            <i className="fas fa-exchange-alt mr-2"></i>
            Trocar Agora
          </Button>
        ) : (
          <Button 
            className="w-full"
            disabled
            variant="secondary"
            data-testid={`button-out-of-stock-${product.id}`}
          >
            <i className="fas fa-times mr-2"></i>
            Sem Estoque
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
