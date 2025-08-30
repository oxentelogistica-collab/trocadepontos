import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddProductModal({ isOpen, onClose }: AddProductModalProps) {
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

  const createProductMutation = useMutation({
    mutationFn: async (productData: any) => {
      const response = await apiRequest("POST", "/api/products", productData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Produto criado",
        description: "O produto foi adicionado ao catálogo com sucesso",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/statistics"] });
      handleClose();
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao criar o produto",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const commonPoints = parseInt(formData.commonPointsCost);
    const goldPoints = parseInt(formData.goldPointsCost);
    const quantity = parseInt(formData.quantity);

    if (isNaN(commonPoints) || isNaN(goldPoints) || isNaN(quantity) || commonPoints <= 0 || goldPoints <= 0 || quantity <= 0) {
      toast({
        title: "Valores inválidos",
        description: "Digite valores válidos para pontos e quantidade",
        variant: "destructive",
      });
      return;
    }

    createProductMutation.mutate({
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
          <DialogTitle>Novo Produto</DialogTitle>
          <DialogDescription>
            Preencha as informações do produto para adicionar ao catálogo.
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
                data-testid="input-product-name"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="category" className="text-sm font-medium">
                Categoria
              </Label>
              <Select value={formData.category} onValueChange={(value) => handleInputChange("category", value)}>
                <SelectTrigger className="mt-2" data-testid="select-category">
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
              data-testid="textarea-description"
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                data-testid="input-common-points"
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
                data-testid="input-gold-points"
                required
              />
            </div>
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
              min="1"
              data-testid="input-quantity"
              required
            />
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
              data-testid="input-image-url"
            />
          </div>
          
          <div className="flex space-x-3">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClose}
              className="flex-1"
              data-testid="button-cancel-product"
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              className="flex-1"
              disabled={createProductMutation.isPending || !formData.name || !formData.commonPointsCost || !formData.goldPointsCost || !formData.quantity}
              data-testid="button-create-product"
            >
              {createProductMutation.isPending ? "Criando..." : "Criar Produto"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
