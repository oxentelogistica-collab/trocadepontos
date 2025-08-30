import { useState } from "react";
import Sidebar from "@/components/admin/sidebar";
import DashboardStats from "@/components/admin/dashboard-stats";
import DeliverersManagement from "@/components/admin/deliverers-management";
import PointsUpload from "@/components/admin/points-upload";
import ProductsManagement from "@/components/admin/products-management";
import TransactionHistory from "@/components/admin/transaction-history";
import AddGoldPointsModal from "@/components/modals/add-gold-points-modal";
import AddCommonPointsModal from "@/components/modals/add-common-points-modal";
import AddProductModal from "@/components/modals/add-product-modal";

export default function AdminDashboard() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [showGoldPointsModal, setShowGoldPointsModal] = useState(false);
  const [showCommonPointsModal, setShowCommonPointsModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);

  const sectionTitles = {
    dashboard: "Dashboard",
    entregadores: "Gerenciar Entregadores",
    pontos: "Atualizar Pontuação",
    produtos: "Gerenciar Produtos",
    historico: "Histórico de Trocas",
  };

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return <DashboardStats />;
      case "entregadores":
        return <DeliverersManagement 
          onAddGoldPoints={() => setShowGoldPointsModal(true)} 
          onAddCommonPoints={() => setShowCommonPointsModal(true)}
        />;
      case "pontos":
        return <PointsUpload />;
      case "produtos":
        return <ProductsManagement onAddProduct={() => setShowProductModal(true)} />;
      case "historico":
        return <TransactionHistory />;
      default:
        return <DashboardStats />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar activeSection={activeSection} onSectionChange={setActiveSection} />
      
      <div className="ml-64 min-h-screen">
        {/* Header */}
        <header className="bg-card border-b px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground" data-testid="text-page-title">
                {sectionTitles[activeSection as keyof typeof sectionTitles]}
              </h1>
              <p className="text-muted-foreground">Visão geral do sistema</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-foreground">Administrador</p>
                <p className="text-xs text-muted-foreground">vsilva27</p>
              </div>
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                <i className="fas fa-user text-primary-foreground"></i>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="p-6">
          {renderContent()}
        </main>
      </div>

      {/* Modals */}
      <AddGoldPointsModal 
        isOpen={showGoldPointsModal} 
        onClose={() => setShowGoldPointsModal(false)} 
      />
      <AddCommonPointsModal 
        isOpen={showCommonPointsModal} 
        onClose={() => setShowCommonPointsModal(false)} 
      />
      <AddProductModal 
        isOpen={showProductModal} 
        onClose={() => setShowProductModal(false)} 
      />
    </div>
  );
}
