import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import type { Deliverer } from "@shared/schema";

interface AddCommonPointsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddCommonPointsModal({ isOpen, onClose }: AddCommonPointsModalProps) {
  const [selectedDelivererId, setSelectedDelivererId] = useState("");
  const [points, setPoints] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: deliverers = [] } = useQuery<Deliverer[]>({
    queryKey: ["/api/deliverers"],
  });

  const addPointsMutation = useMutation({
    mutationFn: async ({ delivererId, points }: { delivererId: string; points: number }) => {
      const response = await fetch(`/api/deliverers/${delivererId}/common-points`, {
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
        description: "Pontos comuns adicionados com sucesso",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/deliverers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/statistics"] });
      handleClose();
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao adicionar pontos comuns",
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
          <DialogTitle>Adicionar Pontos Comuns</DialogTitle>
          <DialogDescription>
            Selecione um entregador e a quantidade de pontos comuns para adicionar.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="deliverer">Entregador</Label>
            <Select value={selectedDelivererId} onValueChange={setSelectedDelivererId}>
              <SelectTrigger className="mt-2" data-testid="select-deliverer-common">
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
            <Label htmlFor="points">Quantidade de Pontos</Label>
            <Input
              id="points"
              type="number"
              min="1"
              placeholder="Digite a quantidade"
              value={points}
              onChange={(e) => setPoints(e.target.value)}
              className="mt-2"
              data-testid="input-common-points"
            />
          </div>
          
          <div className="flex gap-2 pt-4">
            <Button
              type="submit"
              disabled={addPointsMutation.isPending || !selectedDelivererId || !points}
              data-testid="button-add-common"
            >
              {addPointsMutation.isPending ? "Adicionando..." : "Adicionar"}
            </Button>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancelar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}