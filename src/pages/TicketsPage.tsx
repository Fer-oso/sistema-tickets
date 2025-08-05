import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { TicketCard } from "@/components/tickets/TicketCard";
import { useTicketContext } from "@/context/TicketContext";
import { PlusCircle, SearchIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { Ticket, TicketPriority, TicketStatus } from "@/types";

export default function TicketsPage() {
  const { tickets, currentUser } = useTicketContext();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"all" | "mine">("all");
  
  // Filter tickets based on search query and filters
  const filteredTickets = tickets.filter((ticket) => {
    // Search filter
    const matchesSearch = ticket.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Status filter
    const matchesStatus = statusFilter === "all" || ticket.status === statusFilter;
    
    // Priority filter
    const matchesPriority = priorityFilter === "all" || ticket.priority === priorityFilter;
    
    // View mode filter (all tickets or just mine)
    const matchesViewMode = viewMode === "all" || 
      (viewMode === "mine" && ticket.assignedTo && ticket.assignedTo.id === currentUser?.id);
    
    return matchesSearch && matchesStatus && matchesPriority && matchesViewMode;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6 sm:mb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Tickets</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            {viewMode === "all" ? "Gestione y visualice todos los tickets" : "Visualice los tickets asignados a usted"}
          </p>
        </div>
        <div className="flex flex-col xs:flex-row gap-2 w-full xs:w-auto">
          <div className="flex border rounded-md overflow-hidden w-full xs:w-auto">
            <Button 
              variant={viewMode === "all" ? "default" : "outline"}
              onClick={() => setViewMode("all")}
              className="rounded-none flex-1 xs:flex-auto"
            >
              <span className="whitespace-nowrap">Todos</span>
            </Button>
            <Button 
              variant={viewMode === "mine" ? "default" : "outline"}
              onClick={() => setViewMode("mine")}
              className="rounded-none flex-1 xs:flex-auto"
            >
              <span className="whitespace-nowrap">Mis Tickets</span>
            </Button>
          </div>
          <Button asChild className="w-full xs:w-auto">
            <Link to="/new-ticket" className="w-full xs:w-auto">
              <PlusCircle className="mr-2 h-4 w-4" />
              <span className="whitespace-nowrap">Nuevo Ticket</span>
            </Link>
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="w-full">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar tickets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        
        <div className="grid grid-cols-1 xs:grid-cols-2 gap-4 w-full">
          <Select
            value={statusFilter}
            onValueChange={setStatusFilter}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Filtrar por estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              <SelectItem value="open">Abierto</SelectItem>
              <SelectItem value="in-progress">En Progreso</SelectItem>
              <SelectItem value="resolved">Resuelto</SelectItem>
              <SelectItem value="closed">Cerrado</SelectItem>
            </SelectContent>
          </Select>
          
          <Select
            value={priorityFilter}
            onValueChange={setPriorityFilter}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Filtrar por prioridad" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las prioridades</SelectItem>
              <SelectItem value="low">Baja</SelectItem>
              <SelectItem value="medium">Media</SelectItem>
              <SelectItem value="high">Alta</SelectItem>
              <SelectItem value="critical">Crítica</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {filteredTickets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTickets.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} />
          ))}
        </div>
      ) : (
        <div className="text-center py-10">
          <h3 className="text-lg font-medium">No se encontraron tickets</h3>
          <p className="text-muted-foreground">
            No hay tickets que coincidan con los filtros seleccionados
          </p>
        </div>
      )}
    </div>
  );
}