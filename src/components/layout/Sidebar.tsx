import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useTicketContext } from "@/context/TicketContext";
import { ThemeToggle } from "../ui/theme-toggle";
import { 
  BarChart4, 
  CheckSquare, 
  Layers, 
  ListTodo, 
  PlusCircle, 
  Settings, 
  User 
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const Sidebar = () => {
  const { currentUser } = useTicketContext();
  const location = useLocation();

  const routes = [
    {
      label: "Dashboard",
      icon: <BarChart4 className="h-5 w-5" />,
      href: "/dashboard",
      active: location.pathname === "/" || location.pathname === "/dashboard",
    },
    {
      label: "Todos los Tickets",
      icon: <ListTodo className="h-5 w-5" />,
      href: "/tickets",
      active: location.pathname === "/tickets",
    },
    {
      label: "Vista Jerárquica",
      icon: <Layers className="h-5 w-5" />,
      href: "/hierarchical-tasks",
      active: location.pathname === "/hierarchical-tasks",
    },
    {
      label: "Tickets Cerrados",
      icon: <CheckSquare className="h-5 w-5" />,
      href: "/closed-tickets",
      active: location.pathname === "/closed-tickets",
    },
    {
      label: "Crear Ticket",
      icon: <PlusCircle className="h-5 w-5" />,
      href: "/new-ticket",
      active: location.pathname === "/new-ticket",
    },
  ];

  // Add special section for leaders
  if (currentUser?.role === "leader" || currentUser?.role === "admin") {
    routes.push({
      label: "Mis Tickets",
      icon: <User className="h-5 w-5" />,
      href: "/tickets",
      active: location.pathname === "/tickets",
    });
  }

  // Add settings route
  routes.push({
    label: "Configuración",
    icon: <Settings className="h-5 w-5" />,
    href: "/settings",
    active: location.pathname === "/settings",
  });

  return (
    <div className="h-full flex flex-col overflow-y-auto border-r bg-gray-100/40 dark:bg-gray-800/40">
      <div className="p-6">
        <h1 className="text-2xl font-bold tracking-tight">Sistema de Tickets</h1>
        <p className="text-sm text-muted-foreground">
          Administre y gestione tickets de soporte
        </p>
      </div>
      <div className="flex-1 space-y-1 p-4">
        {routes.map((route) => (
          <Button
            key={route.href}
            variant={route.active ? "secondary" : "ghost"}
            className={cn(
              "w-full justify-start h-10",
              route.active ? "bg-primary/10" : ""
            )}
            asChild
          >
            <Link to={route.href}>
              {route.icon}
              <span className="ml-2">{route.label}</span>
            </Link>
          </Button>
        ))}
      </div>
      {currentUser && (
        <div className="mt-auto border-t p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-muted-foreground">
              Ticket Management v2.0
            </p>
            <ThemeToggle />
          </div>
          <div className="flex items-center gap-x-3">
            {currentUser.avatar ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="h-8 w-8 rounded-full"
              />
            ) : (
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                {currentUser.name.charAt(0)}
              </div>
            )}
            <div className="space-y-1">
              <p className="text-sm font-medium">{currentUser.name}</p>
              <p className="text-xs text-muted-foreground capitalize">
                {currentUser.role}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;