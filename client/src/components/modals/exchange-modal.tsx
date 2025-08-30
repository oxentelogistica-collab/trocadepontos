import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Product } from "@shared/schema";

interface ExchangeModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
  deliverer: any;
  onExchangeSuccess: () => void;
}

export default function ExchangeModal({ 
  isOpen, 
  onClose, 
  product, 
  deliverer, 
  onExchangeSuccess 
}: ExchangeModalProps) {
  const [selectedPointType, setSelectedPointType] = useState<"common" | "gold">("common");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const exchangeMutation = useMutation({
    mutationFn: async (data: { delivererId: string; productId: string; pointType: string }) => {
      const response = await apiRequest("POST", "/api/transactions", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Troca realizada com sucesso!",
        description: `Você trocou ${product.name} por ${selectedPointType === "gold" ? product.goldPointsCost : product.commonPointsCost} pontos ${selectedPointType === "gold" ? "gold" : "comuns"}.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      onExchangeSuccess();
    },
    onError: (error: any) => {
      toast({
        title: "Erro na troca",
        description: "Saldo insuficiente para realizar esta troca.",
        variant: "destructive",
      });
    },
  });

  const handleExchange = () => {
    exchangeMutation.mutate({
      delivererId: deliverer.id,
      productId: product.id,
      pointType: selectedPointType,
    });
  };

  const canAffordCommon = deliverer.commonPoints >= product.commonPointsCost;
  const canAffordGold = deliverer.goldPoints >= product.goldPointsCost;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Confirmar Troca</DialogTitle>
          <DialogDescription>
            Revise os detalhes da troca antes de confirmar.
          </DialogDescription>
        </DialogHeader>
        
        {/* User Info */}
        <div className="bg-muted p-4 rounded-lg">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="font-medium text-foreground" data-testid="text-deliverer-name">
                {deliverer.name}
              </p>
              <p className="text-sm text-muted-foreground" data-testid="text-deliverer-cpf">
                {deliverer.cpf}
              </p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Pontos Comuns</p>
              <p className="text-lg font-bold text-blue-600" data-testid="text-current-common-points">
                {deliverer.commonPoints.toLocaleString()}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Pontos Gold</p>
              <p className="text-lg font-bold text-yellow-600" data-testid="text-current-gold-points">
                {deliverer.goldPoints.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
        
        {/* Product Info */}
        <div className="border border-input p-4 rounded-lg">
          <h4 className="font-medium text-foreground mb-2" data-testid="text-selected-product">
            {product.name}
          </h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Custo em Pontos Comuns:</span>
              <span className="font-medium text-blue-600" data-testid="text-common-cost">
                {product.commonPointsCost.toLocaleString()} pts
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Custo em Pontos Gold:</span>
              <span className="font-medium text-yellow-600" data-testid="text-gold-cost">
                {product.goldPointsCost.toLocaleString()} pts
              </span>
            </div>
          </div>
        </div>
        
        {/* Exchange Options */}
        <div>
          <p className="text-sm font-medium text-foreground mb-3">
            Escolha o tipo de pontos para troca:
          </p>
          <RadioGroup 
            value={selectedPointType} 
            onValueChange={(value) => setSelectedPointType(value as "common" | "gold")}
            className="space-y-2"
          >
            <div className={`flex items-center space-x-2 p-3 border rounded-lg ${canAffordCommon ? 'border-input hover:bg-accent cursor-pointer' : 'border-destructive bg-destructive/5'}`}>
              <RadioGroupItem 
                value="common" 
                id="common" 
                disabled={!canAffordCommon}
                data-testid="radio-common-points"
              />
              <Label htmlFor="common" className="flex-1 cursor-pointer">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-foreground">Pontos Comuns</span>
                  <span className="font-bold text-blue-600">
                    {product.commonPointsCost.toLocaleString()} pts
                  </span>
                </div>
                <p className={`text-xs ${canAffordCommon ? 'text-muted-foreground' : 'text-destructive'}`}>
                  {canAffordCommon ? 'Saldo suficiente' : 'Saldo insuficiente'}
                </p>
              </Label>
            </div>
            
            <div className={`flex items-center space-x-2 p-3 border rounded-lg ${canAffordGold ? 'border-input hover:bg-accent cursor-pointer' : 'border-destructive bg-destructive/5'}`}>
              <RadioGroupItem 
                value="gold" 
                id="gold" 
                disabled={!canAffordGold}
                data-testid="radio-gold-points"
              />
              <Label htmlFor="gold" className="flex-1 cursor-pointer">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-foreground">Pontos Gold</span>
                  <span className="font-bold text-yellow-600">
                    {product.goldPointsCost.toLocaleString()} pts
                  </span>
                </div>
                <p className={`text-xs ${canAffordGold ? 'text-muted-foreground' : 'text-destructive'}`}>
                  {canAffordGold ? 'Saldo suficiente' : 'Saldo insuficiente'}
                </p>
              </Label>
            </div>
          </RadioGroup>
        </div>
        
        <div className="flex space-x-3">
          <Button 
            type="button" 
            variant="outline" 
            onClick={onClose}
            className="flex-1"
            data-testid="button-cancel-exchange"
          >
            Cancelar
          </Button>
          <Button 
            onClick={handleExchange}
            className="flex-1"
            disabled={
              exchangeMutation.isPending || 
              (selectedPointType === "common" && !canAffordCommon) ||
              (selectedPointType === "gold" && !canAffordGold)
            }
            data-testid="button-confirm-exchange"
          >
            {exchangeMutation.isPending ? "Processando..." : "Confirmar Troca"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
