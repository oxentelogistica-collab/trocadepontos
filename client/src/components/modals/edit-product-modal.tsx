import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Product } from "@shared/schema";

interface EditProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
}

export default function EditProductModal({ isOpen, onClose, product }: EditProductModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    imageUrl: "",
    commonPointsCost: "",
    goldPointsCost: "",
    quantity: "",
    category: "Eletrônicos",
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        description: product.description || "",
        imageUrl: product.imageUrl || "",
        commonPointsCost: product.commonPointsCost.toString(),
        goldPointsCost: product.goldPointsCost.toString(),
        quantity: product.quantity.toString(),
        category: "Eletrônicos",
      });
    }
  }, [product]);

  const updateProductMutation = useMutation({
    mutationFn: async (productData: any) => {
      const response = await apiRequest("PUT", `/api/products/${product?.id}`, productData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Produto atualizado",
        description: "O produto foi atualizado com sucesso",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products/active"] });
      queryClient.invalidateQueries({ queryKey: ["/api/statistics"] });
      handleClose();
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao atualizar o produto",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const commonPoints = parseInt(formData.commonPointsCost);
    const goldPoints = parseInt(formData.goldPointsCost);
    const quantity = parseInt(formData.quantity);

    if (isNaN(commonPoints) || isNaN(goldPoints) || isNaN(quantity) || commonPoints <= 0 || goldPoints <= 0 || quantity < 0) {
      toast({
        title: "Valores inválidos",
        description: "Digite valores válidos para pontos e quantidade",
        variant: "destructive",
      });
      return;
    }

    updateProductMutation.mutate({
      name: formData.name,
      description: formData.description,
      imageUrl: formData.imageUrl || null,
      commonPointsCost: commonPoints,
      goldPointsCost: goldPoints,
      quantity: quantity,
      isActive: true,
    });
  };

  const handleClose = () => {
    setFormData({
      name: "",
      description: "",
      imageUrl: "",
      commonPointsCost: "",
      goldPointsCost: "",
      quantity: "",
      category: "Eletrônicos",
    });
    onClose();
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Produto</DialogTitle>
          <DialogDescription>
            Atualize as informações do produto no catálogo.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name" className="text-sm font-medium">
                Nome do Produto
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="Ex: iPhone 15 Pro"
                className="mt-2"
                data-testid="input-edit-product-name"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="category" className="text-sm font-medium">
                Categoria
              </Label>
              <Select value={formData.category} onValueChange={(value) => handleInputChange("category", value)}>
                <SelectTrigger className="mt-2" data-testid="select-edit-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Eletrônicos">Eletrônicos</SelectItem>
                  <SelectItem value="Acessórios">Acessórios</SelectItem>
                  <SelectItem value="Casa e Jardim">Casa e Jardim</SelectItem>
                  <SelectItem value="Esportes">Esportes</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div>
            <Label htmlFor="description" className="text-sm font-medium">
              Descrição
            </Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              placeholder="Descreva o produto..."
              rows={3}
              className="mt-2"
              data-testid="textarea-edit-description"
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="commonPoints" className="text-sm font-medium">
                Pontos Comuns
              </Label>
              <Input
                id="commonPoints"
                type="number"
                value={formData.commonPointsCost}
                onChange={(e) => handleInputChange("commonPointsCost", e.target.value)}
                placeholder="Ex: 12500"
                className="mt-2"
                min="1"
                data-testid="input-edit-common-points"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="goldPoints" className="text-sm font-medium">
                Pontos Gold
              </Label>
              <Input
                id="goldPoints"
                type="number"
                value={formData.goldPointsCost}
                onChange={(e) => handleInputChange("goldPointsCost", e.target.value)}
                placeholder="Ex: 8000"
                className="mt-2"
                min="1"
                data-testid="input-edit-gold-points"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="quantity" className="text-sm font-medium">
                Quantidade Disponível
              </Label>
              <Input
                id="quantity"
                type="number"
                value={formData.quantity}
                onChange={(e) => handleInputChange("quantity", e.target.value)}
                placeholder="Ex: 100"
                className="mt-2"
                min="0"
                data-testid="input-edit-quantity"
                required
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="imageUrl" className="text-sm font-medium">
              URL da Imagem (opcional)
            </Label>
            <Input
              id="imageUrl"
              type="url"
              value={formData.imageUrl}
              onChange={(e) => handleInputChange("imageUrl", e.target.value)}
              placeholder="https://exemplo.com/imagem.jpg"
              className="mt-2"
              data-testid="input-edit-image-url"
            />
          </div>
          
          <div className="flex space-x-3">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClose}
              className="flex-1"
              data-testid="button-cancel-edit-product"
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              className="flex-1"
              disabled={updateProductMutation.isPending || !formData.name || !formData.commonPointsCost || !formData.goldPointsCost || !formData.quantity}
              data-testid="button-update-product"
            >
              {updateProductMutation.isPending ? "Atualizando..." : "Atualizar Produto"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}