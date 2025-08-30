import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useState } from "react";
import type { Deliverer } from "@shared/schema";
import EditDelivererModal from "@/components/modals/edit-deliverer-modal";

interface DeliverersManagementProps {
  onAddGoldPoints: () => void;
  onAddCommonPoints: () => void;
}

export default function DeliverersManagement({ onAddGoldPoints, onAddCommonPoints }: DeliverersManagementProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualForm, setManualForm] = useState({ name: "", cpf: "" });
  const [editingDeliverer, setEditingDeliverer] = useState<Deliverer | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: deliverers = [], isLoading } = useQuery<Deliverer[]>({
    queryKey: ["/api/deliverers"],
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/deliverers/upload", {
        method: "POST",
        body: formData,
      });
      if (!response.ok) throw new Error("Upload failed");
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Upload concluído",
        description: data.message,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/deliverers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/statistics"] });
      setSelectedFile(null);
    },
    onError: () => {
      toast({
        title: "Erro no upload",
        description: "Falha ao processar o arquivo",
        variant: "destructive",
      });
    },
  });

  const createMutation = useMutation({
    mutationFn: async (delivererData: { name: string; cpf: string }) => {
      const response = await apiRequest("POST", "/api/deliverers", delivererData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Entregador cadastrado",
        description: "Entregador criado com sucesso",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/deliverers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/statistics"] });
      setManualForm({ name: "", cpf: "" });
      setShowManualForm(false);
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao cadastrar",
        description: error.message || "Falha ao criar entregador",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      uploadMutation.mutate(selectedFile);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualForm.name.trim() && manualForm.cpf.trim()) {
      createMutation.mutate(manualForm);
    }
  };

  const handleManualFormChange = (field: string, value: string) => {
    setManualForm(prev => ({ ...prev, [field]: value }));
  };

  const filteredDeliverers = deliverers.filter((deliverer: Deliverer) =>
    deliverer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    deliverer.cpf.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Gerenciar Entregadores</h2>
          <p className="text-muted-foreground">Cadastre novos entregadores e gerencie pontos gold</p>
        </div>
        <div className="space-x-2">
          <Button onClick={onAddCommonPoints} variant="outline" data-testid="button-add-common-points">
            <i className="fas fa-coins mr-2"></i>
            Adicionar Pontos Comuns
          </Button>
          <Button onClick={onAddGoldPoints} variant="secondary" data-testid="button-add-gold-points">
            <i className="fas fa-star mr-2"></i>
            Adicionar Pontos Gold
          </Button>
        </div>
      </div>

      {/* Upload Section */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Cadastro via Planilha</h3>
          <div className="border-2 border-dashed border-border p-8 rounded-lg text-center">
            <i className="fas fa-cloud-upload-alt text-4xl text-muted-foreground mb-4"></i>
            <p className="text-foreground font-medium mb-2">
              Arraste a planilha aqui ou clique para selecionar
            </p>
            <p className="text-sm text-muted-foreground mb-4">
              Formato: .xlsx com colunas Nome e CPF
            </p>
            
            {selectedFile && (
              <div className="mb-4 p-3 bg-accent rounded-lg">
                <p className="text-sm font-medium">{selectedFile.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </p>
              </div>
            )}

            <div className="space-x-2">
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileSelect}
                className="hidden"
                id="deliverer-upload"
                data-testid="input-file-deliverers"
              />
              <label htmlFor="deliverer-upload">
                <Button variant="outline" asChild>
                  <span>Selecionar Arquivo</span>
                </Button>
              </label>
              
              {selectedFile && (
                <Button 
                  onClick={handleUpload}
                  disabled={uploadMutation.isPending}
                  data-testid="button-upload-deliverers"
                >
                  {uploadMutation.isPending ? "Enviando..." : "Enviar"}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Manual Registration */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-foreground">Cadastro Manual</h3>
            <Button 
              onClick={() => setShowManualForm(!showManualForm)}
              variant="outline"
              data-testid="button-toggle-manual-form"
            >
              <i className="fas fa-user-plus mr-2"></i>
              {showManualForm ? "Cancelar" : "Novo Entregador"}
            </Button>
          </div>
          
          {showManualForm && (
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="manual-name">Nome</Label>
                  <Input
                    id="manual-name"
                    type="text"
                    placeholder="Nome do entregador"
                    value={manualForm.name}
                    onChange={(e) => handleManualFormChange("name", e.target.value)}
                    required
                    data-testid="input-manual-name"
                  />
                </div>
                <div>
                  <Label htmlFor="manual-cpf">CPF</Label>
                  <Input
                    id="manual-cpf"
                    type="text"
                    placeholder="000.000.000-00"
                    value={manualForm.cpf}
                    onChange={(e) => handleManualFormChange("cpf", e.target.value)}
                    required
                    data-testid="input-manual-cpf"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button 
                  type="submit"
                  disabled={createMutation.isPending || !manualForm.name.trim() || !manualForm.cpf.trim()}
                  data-testid="button-submit-manual"
                >
                  {createMutation.isPending ? "Cadastrando..." : "Cadastrar Entregador"}
                </Button>
                <Button 
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setManualForm({ name: "", cpf: "" });
                    setShowManualForm(false);
                  }}
                  data-testid="button-cancel-manual"
                >
                  Cancelar
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      {/* Deliverers Table */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-foreground">Entregadores Cadastrados</h3>
            <div className="relative">
              <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"></i>
              <Input
                type="text"
                placeholder="Buscar entregador..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-80"
                data-testid="input-search-deliverers"
              />
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted">
                <tr>
                  <th className="text-left py-3 px-6 text-muted-foreground font-medium">Nome</th>
                  <th className="text-left py-3 px-6 text-muted-foreground font-medium">CPF</th>
                  <th className="text-left py-3 px-6 text-muted-foreground font-medium">Pontos Comuns</th>
                  <th className="text-left py-3 px-6 text-muted-foreground font-medium">Pontos Gold</th>
                  <th className="text-left py-3 px-6 text-muted-foreground font-medium">Última Atualização</th>
                  <th className="text-left py-3 px-6 text-muted-foreground font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center">
                      <div className="animate-pulse">Carregando entregadores...</div>
                    </td>
                  </tr>
                ) : filteredDeliverers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-muted-foreground">
                      {searchTerm ? "Nenhum entregador encontrado" : "Nenhum entregador cadastrado"}
                    </td>
                  </tr>
                ) : (
                  filteredDeliverers.map((deliverer: Deliverer) => (
                    <tr key={deliverer.id} className="border-b hover:bg-muted/50" data-testid={`row-deliverer-${deliverer.id}`}>
                      <td className="py-4 px-6 text-foreground" data-testid={`text-deliverer-name-${deliverer.id}`}>
                        {deliverer.name}
                      </td>
                      <td className="py-4 px-6 text-muted-foreground" data-testid={`text-deliverer-cpf-${deliverer.id}`}>
                        {deliverer.cpf}
                      </td>
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800" data-testid={`text-common-points-${deliverer.id}`}>
                          <i className="fas fa-coins mr-1"></i>
                          {deliverer.commonPoints.toLocaleString()} pts
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-800" data-testid={`text-gold-points-${deliverer.id}`}>
                          <i className="fas fa-star mr-1"></i>
                          {deliverer.goldPoints.toLocaleString()} pts
                        </span>
                      </td>
                      <td className="py-4 px-6 text-muted-foreground" data-testid={`text-last-update-${deliverer.id}`}>
                        {new Date(deliverer.updatedAt).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-6">
                        <Button
                          onClick={() => setEditingDeliverer(deliverer)}
                          variant="outline"
                          size="sm"
                          data-testid={`button-edit-${deliverer.id}`}
                        >
                          <i className="fas fa-edit mr-1"></i>
                          Editar
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      
      <EditDelivererModal
        isOpen={!!editingDeliverer}
        onClose={() => setEditingDeliverer(null)}
        deliverer={editingDeliverer}
      />
    </div>
  );
}
