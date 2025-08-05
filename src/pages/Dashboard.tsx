import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TicketCard } from "@/components/tickets/TicketCard";
import { useTicketContext } from "@/context/TicketContext";
import { CheckCircle, Clock, EyeIcon, TicketIcon, UserIcon } from "lucide-react";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const { tickets } = useTicketContext();

  // Calculate statistics
  const totalTickets = tickets.length;
  const openTickets = tickets.filter((ticket) => ticket.status === "open").length;
  const resolvedTickets = tickets.filter((ticket) => ticket.status === "resolved").length;
  const unassignedTickets = tickets.filter((ticket) => !ticket.assignedTo).length;
  
  // Get latest tickets
  const latestTickets = [...tickets]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  // Get critical tickets
  const criticalTickets = tickets
    .filter((ticket) => ticket.priority === "critical" && ticket.status !== "closed")
    .slice(0, 3);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Resumen del sistema de tickets</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Total de Tickets</CardTitle>
            <TicketIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTickets}</div>
            <p className="text-xs text-muted-foreground">Tickets en el sistema</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Tickets Abiertos</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{openTickets}</div>
            <p className="text-xs text-muted-foreground">Esperan ser atendidos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Tickets Resueltos</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{resolvedTickets}</div>
            <p className="text-xs text-muted-foreground">Completados satisfactoriamente</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Sin Asignar</CardTitle>
            <UserIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{unassignedTickets}</div>
            <p className="text-xs text-muted-foreground">Necesitan un responsable</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Últimos Tickets</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {latestTickets.length > 0 ? (
              <div className="space-y-4">
                {latestTickets.map((ticket) => (
                  <div key={ticket.id} className="border rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium">{ticket.title}</h3>
                      <Badge
                        variant="outline"
                        className={`capitalize ${
                          ticket.status === "open" ? "bg-purple-100 text-purple-800 hover:bg-purple-200 dark:bg-purple-900/40 dark:text-purple-300 dark:hover:bg-purple-900/60" : 
                          ticket.status === "in-progress" ? "bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:hover:bg-amber-900/60" : 
                          ticket.status === "resolved" ? "bg-cyan-100 text-cyan-800 hover:bg-cyan-200 dark:bg-cyan-900/40 dark:text-cyan-300 dark:hover:bg-cyan-900/60" :
                          "bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                        }`}
                      >
                        {ticket.status === "open" && "Abierto"}
                        {ticket.status === "in-progress" && "En Progreso"}
                        {ticket.status === "resolved" && "Resuelto"}
                        {ticket.status === "closed" && "Cerrado"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground truncate mt-1">
                      {ticket.description}
                    </p>
                    <div className="mt-3 flex justify-end">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="h-8 px-2 text-xs"
                        asChild
                      >
                        <Link to={`/ticket/${ticket.id}`}>
                          <EyeIcon className="h-3 w-3 mr-1" />
                          Ver
                        </Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No hay tickets registrados.</p>
            )}
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Tickets Críticos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {criticalTickets.length > 0 ? (
              <div className="space-y-4">
                {criticalTickets.map((ticket) => (
                  <div key={ticket.id} className="border rounded-lg p-3 border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-900/20">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium">{ticket.title}</h3>
                      <Badge
                        className="bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-900/40 dark:text-red-300 dark:hover:bg-red-900/60"
                      >
                        Prioridad Crítica
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground truncate mt-1">
                      {ticket.description}
                    </p>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-xs">
                        {ticket.assignedTo 
                          ? `Asignado a: ${ticket.assignedTo.name}` 
                          : "Sin asignar"}
                      </span>
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant="outline"
                          className={`
                          ${ticket.status === "open" ? "bg-purple-100 text-purple-800 hover:bg-purple-200 dark:bg-purple-900/40 dark:text-purple-300 dark:hover:bg-purple-900/60" : 
                          ticket.status === "in-progress" ? "bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:hover:bg-amber-900/60" : 
                          "bg-cyan-100 text-cyan-800 hover:bg-cyan-200 dark:bg-cyan-900/40 dark:text-cyan-300 dark:hover:bg-cyan-900/60"}`}
                        >
                          {ticket.status === "open" && "Abierto"}
                          {ticket.status === "in-progress" && "En Progreso"}
                          {ticket.status === "resolved" && "Resuelto"}
                        </Badge>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="h-7 px-2 text-xs"
                          asChild
                        >
                          <Link to={`/ticket/${ticket.id}`}>
                            <EyeIcon className="h-3 w-3 mr-1" />
                            Ver
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No hay tickets críticos activos.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-4">Actividad Reciente</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {latestTickets.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} />
          ))}
        </div>
      </div>
    </div>
  );
}