import { useLocation } from "wouter";

interface SidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

export default function Sidebar({ activeSection, onSectionChange }: SidebarProps) {
  const [, setLocation] = useLocation();

  const handleLogout = () => {
    setLocation("/admin");
  };

  const menuItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: "fas fa-tachometer-alt",
    },
    {
      id: "entregadores",
      label: "Entregadores",
      icon: "fas fa-users",
    },
    {
      id: "pontos",
      label: "Atualizar Pontos",
      icon: "fas fa-coins",
    },
    {
      id: "produtos",
      label: "Produtos",
      icon: "fas fa-gift",
    },
    {
      id: "historico",
      label: "Histórico",
      icon: "fas fa-history",
    },
  ];

  return (
    <div className="fixed left-0 top-0 h-full w-64 bg-card border-r shadow-sm">
      <div className="p-6 border-b">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
            <i className="fas fa-exchange-alt text-primary-foreground"></i>
          </div>
          <div>
            <h2 className="font-bold text-foreground">Sistema de Pontos</h2>
            <p className="text-sm text-muted-foreground">Painel Admin</p>
          </div>
        </div>
      </div>
      
      <nav className="p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => onSectionChange(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-left ${
                  activeSection === item.id
                    ? "bg-accent text-accent-foreground"
                    : "hover:bg-accent text-muted-foreground hover:text-accent-foreground"
                }`}
                data-testid={`nav-${item.id}`}
              >
                <i className={`${item.icon} w-5`}></i>
                <span>{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
      
      <div className="absolute bottom-4 left-4 right-4">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center space-x-2 px-4 py-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
          data-testid="button-logout"
        >
          <i className="fas fa-sign-out-alt"></i>
          <span>Sair</span>
        </button>
      </div>
    </div>
  );
}
