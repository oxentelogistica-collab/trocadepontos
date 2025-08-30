import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { UploadHistory } from "@shared/schema";

export default function PointsUpload() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadStats, setUploadStats] = useState({
    processed: 0,
    notFound: 0,
    errors: 0,
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: uploadHistory = [] } = useQuery<UploadHistory[]>({
    queryKey: ["/api/upload-history"],
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/points/upload", {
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
      setUploadStats({
        processed: data.processedCount,
        notFound: data.errorCount,
        errors: 0,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/upload-history"] });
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

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Atualizar Pontuação</h2>
        <p className="text-muted-foreground">Faça upload da planilha para atualizar pontos dos entregadores</p>
      </div>

      {/* Upload Section */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Upload de Pontuação</h3>
          <div className="border-2 border-dashed border-border p-8 rounded-lg text-center">
            <i className="fas fa-file-excel text-4xl text-green-600 mb-4"></i>
            <p className="text-foreground font-medium mb-2">Arraste a planilha de pontos aqui</p>
            <p className="text-sm text-muted-foreground mb-4">
              Formato: .xlsx com colunas Nome e Pontos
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
                id="points-upload"
                data-testid="input-file-points"
              />
              <label htmlFor="points-upload">
                <Button variant="outline" asChild>
                  <span>Selecionar Planilha</span>
                </Button>
              </label>
              
              {selectedFile && (
                <Button 
                  onClick={handleUpload}
                  disabled={uploadMutation.isPending}
                  data-testid="button-upload-points"
                >
                  {uploadMutation.isPending ? "Processando..." : "Processar"}
                </Button>
              )}
            </div>
          </div>
          
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-muted p-4 rounded-lg">
              <div className="flex items-center space-x-3">
                <i className="fas fa-check-circle text-green-600"></i>
                <div>
                  <p className="text-sm font-medium text-foreground">Processados</p>
                  <p className="text-lg font-bold text-green-600" data-testid="text-processed-count">
                    {uploadStats.processed}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-muted p-4 rounded-lg">
              <div className="flex items-center space-x-3">
                <i className="fas fa-exclamation-triangle text-yellow-600"></i>
                <div>
                  <p className="text-sm font-medium text-foreground">Não Encontrados</p>
                  <p className="text-lg font-bold text-yellow-600" data-testid="text-not-found-count">
                    {uploadStats.notFound}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-muted p-4 rounded-lg">
              <div className="flex items-center space-x-3">
                <i className="fas fa-times-circle text-destructive"></i>
                <div>
                  <p className="text-sm font-medium text-foreground">Erros</p>
                  <p className="text-lg font-bold text-destructive" data-testid="text-error-count">
                    {uploadStats.errors}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upload History */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-foreground mb-6">Histórico de Uploads</h3>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted">
                <tr>
                  <th className="text-left py-3 px-6 text-muted-foreground font-medium">Data/Hora</th>
                  <th className="text-left py-3 px-6 text-muted-foreground font-medium">Arquivo</th>
                  <th className="text-left py-3 px-6 text-muted-foreground font-medium">Tipo</th>
                  <th className="text-left py-3 px-6 text-muted-foreground font-medium">Processados</th>
                  <th className="text-left py-3 px-6 text-muted-foreground font-medium">Erros</th>
                  <th className="text-left py-3 px-6 text-muted-foreground font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {uploadHistory.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-muted-foreground">
                      Nenhum upload realizado ainda
                    </td>
                  </tr>
                ) : (
                  uploadHistory.map((upload: UploadHistory) => (
                    <tr key={upload.id} className="border-b" data-testid={`row-upload-${upload.id}`}>
                      <td className="py-4 px-6 text-foreground">
                        {new Date(upload.createdAt).toLocaleString()}
                      </td>
                      <td className="py-4 px-6 text-muted-foreground">{upload.fileName}</td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                          upload.uploadType === "deliverers" 
                            ? "bg-blue-100 text-blue-800" 
                            : "bg-green-100 text-green-800"
                        }`}>
                          {upload.uploadType === "deliverers" ? "Entregadores" : "Pontos"}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-green-600 font-medium">{upload.processedCount}</td>
                      <td className="py-4 px-6 text-destructive font-medium">{upload.errorCount}</td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                          upload.status === "completed" 
                            ? "bg-green-100 text-green-800"
                            : upload.status === "failed"
                            ? "bg-red-100 text-red-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}>
                          {upload.status === "completed" ? "Concluído" : 
                           upload.status === "failed" ? "Falhou" : "Processando"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
