import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface DeliveryLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (deliverer: any) => void;
}

export default function DeliveryLoginModal({ isOpen, onClose, onLoginSuccess }: DeliveryLoginModalProps) {
  const [cpf, setCpf] = useState("");
  const { toast } = useToast();

  const loginMutation = useMutation({
    mutationFn: async (cpf: string) => {
      const response = await apiRequest("POST", "/api/auth/deliverer/login", { cpf });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Login realizado",
        description: `Bem-vindo, ${data.deliverer.name}!`,
      });
      onLoginSuccess(data.deliverer);
    },
    onError: (error: any) => {
      toast({
        title: "CPF não encontrado",
        description: "Verifique se o CPF está correto ou entre em contato com o administrador.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cpf) return;

    // Basic CPF format validation
    const cleanCpf = cpf.replace(/\D/g, "");
    if (cleanCpf.length !== 11) {
      toast({
        title: "CPF inválido",
        description: "Digite um CPF válido com 11 dígitos",
        variant: "destructive",
      });
      return;
    }

    loginMutation.mutate(formatCpf(cleanCpf));
  };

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

  const handleClose = () => {
    setCpf("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Login do Entregador</DialogTitle>
          <DialogDescription>
            Digite seu CPF para acessar seus pontos e realizar trocas.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="cpf" className="text-sm font-medium">
              CPF
            </Label>
            <Input
              id="cpf"
              type="text"
              value={cpf}
              onChange={handleCpfChange}
              placeholder="000.000.000-00"
              className="mt-2"
              maxLength={14}
              data-testid="input-cpf"
              required
            />
            <p className="text-xs text-muted-foreground mt-1">
              Digite seu CPF para acessar seus pontos
            </p>
          </div>
          
          <Button 
            type="submit" 
            className="w-full"
            disabled={loginMutation.isPending || cpf.length < 14}
            data-testid="button-login-deliverer"
          >
            <i className="fas fa-sign-in-alt mr-2"></i>
            {loginMutation.isPending ? "Entrando..." : "Entrar"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
