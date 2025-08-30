import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import type { Deliverer } from "@shared/schema";

interface EditDelivererModalProps {
  isOpen: boolean;
  onClose: () => void;
  deliverer: Deliverer | null;
}

export default function EditDelivererModal({ isOpen, onClose, deliverer }: EditDelivererModalProps) {
  const [name, setName] = useState("");
  const [cpf, setCpf] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (deliverer) {
      setName(deliverer.name);
      setCpf(deliverer.cpf);
    }
  }, [deliverer]);

  const formatCpf = (value: string) => {
    const cleaned = value.replace(/\D/g, "");
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{3})(\d{2})$/);
    if (match) {
      return `${match[1]}.${match[2]}.${match[3]}-${match[4]}`;
    }
    return value;
  };

  const handleCpfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "");
    if (value.length <= 11) {
      setCpf(formatCpf(value));
    }
  };

  const updateDelivererMutation = useMutation({
    mutationFn: async ({ id, name, cpf }: { id: string; name: string; cpf: string }) => {
      const response = await fetch(`/api/deliverers/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, cpf }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update deliverer");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Entregador atualizado",
        description: "Dados do entregador atualizados com sucesso",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/deliverers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/statistics"] });
      handleClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Erro",
        description: error.message || "Falha ao atualizar entregador",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliverer || !name || !cpf) return;

    const cleanCpf = cpf.replace(/\D/g, "");
    if (cleanCpf.length !== 11) {
      toast({
        title: "CPF inválido",
        description: "Digite um CPF válido com 11 dígitos",
        variant: "destructive",
      });
      return;
    }

    updateDelivererMutation.mutate({ 
      id: deliverer.id, 
      name, 
      cpf: formatCpf(cleanCpf) 
    });
  };

  const handleClose = () => {
    setName("");
    setCpf("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Editar Entregador</DialogTitle>
          <DialogDescription>
            Atualize os dados do entregador.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Nome</Label>
            <Input
              id="name"
              type="text"
              placeholder="Nome completo"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-2"
              data-testid="input-edit-name"
            />
          </div>
          
          <div>
            <Label htmlFor="cpf">CPF</Label>
            <Input
              id="cpf"
              type="text"
              placeholder="000.000.000-00"
              value={cpf}
              onChange={handleCpfChange}
              className="mt-2"
              maxLength={14}
              data-testid="input-edit-cpf"
            />
          </div>
          
          <div className="flex gap-2 pt-4">
            <Button
              type="submit"
              disabled={updateDelivererMutation.isPending || !name || !cpf}
              data-testid="button-save-deliverer"
            >
              {updateDelivererMutation.isPending ? "Salvando..." : "Salvar"}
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