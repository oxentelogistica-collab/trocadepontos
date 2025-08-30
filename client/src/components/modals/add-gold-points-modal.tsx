import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import type { Deliverer } from "@shared/schema";

interface AddGoldPointsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddGoldPointsModal({ isOpen, onClose }: AddGoldPointsModalProps) {
  const [selectedDelivererId, setSelectedDelivererId] = useState("");
  const [points, setPoints] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: deliverers = [] } = useQuery<Deliverer[]>({
    queryKey: ["/api/deliverers"],
  });

  const addPointsMutation = useMutation({
    mutationFn: async ({ delivererId, points }: { delivererId: string; points: number }) => {
      const response = await fetch(`/api/deliverers/${delivererId}/gold-points`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ points }),
      });
      if (!response.ok) throw new Error("Failed to add points");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Pontos adicionados",
        description: "Pontos gold adicionados com sucesso",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/deliverers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/statistics"] });
      handleClose();
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao adicionar pontos gold",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDelivererId || !points) return;

    const pointsNumber = parseInt(points);
    if (isNaN(pointsNumber) || pointsNumber <= 0) {
      toast({
        title: "Valor inválido",
        description: "Digite uma quantidade válida de pontos",
        variant: "destructive",
      });
      return;
    }

    addPointsMutation.mutate({ delivererId: selectedDelivererId, points: pointsNumber });
  };

  const handleClose = () => {
    setSelectedDelivererId("");
    setPoints("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Adicionar Pontos Gold</DialogTitle>
          <DialogDescription>
            Selecione um entregador e a quantidade de pontos gold para adicionar.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="deliverer" className="text-sm font-medium">
              Entregador
            </Label>
            <Select value={selectedDelivererId} onValueChange={setSelectedDelivererId}>
              <SelectTrigger className="mt-2" data-testid="select-deliverer">
                <SelectValue placeholder="Selecione um entregador" />
              </SelectTrigger>
              <SelectContent>
                {deliverers.map((deliverer: Deliverer) => (
                  <SelectItem key={deliverer.id} value={deliverer.id}>
                    {deliverer.name} - {deliverer.cpf}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="points" className="text-sm font-medium">
              Quantidade de Pontos Gold
            </Label>
            <Input
              id="points"
              type="number"
              value={points}
              onChange={(e) => setPoints(e.target.value)}
              placeholder="Digite a quantidade"
              className="mt-2"
              min="1"
              data-testid="input-gold-points"
              required
            />
          </div>
          
          <div className="flex space-x-3">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClose}
              className="flex-1"
              data-testid="button-cancel-gold"
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              className="flex-1"
              disabled={addPointsMutation.isPending || !selectedDelivererId || !points}
              data-testid="button-add-gold"
            >
              {addPointsMutation.isPending ? "Adicionando..." : "Adicionar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
