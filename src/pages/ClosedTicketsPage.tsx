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
import { SearchIcon } from "lucide-react";
import { useState } from "react";
import { Ticket, TicketPriority } from "@/types";

export default function ClosedTicketsPage() {
  const { tickets } = useTicketContext();
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  
  // Get only closed tickets
  const closedTickets = tickets.filter(ticket => ticket.status === "closed");
  
  // Filter closed tickets based on search query and priority
  const filteredTickets = closedTickets.filter((ticket) => {
    // Search filter
    const matchesSearch = ticket.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Priority filter
    const matchesPriority = priorityFilter === "all" || ticket.priority === priorityFilter;
    
    return matchesSearch && matchesPriority;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Tickets Cerrados</h1>
        <p className="text-muted-foreground">
          Visualice y gestione los tickets que han sido cerrados
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-end">
        <div className="w-full sm:w-1/2">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar tickets cerrados..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        
        <div className="w-full sm:w-1/2">
          <Select
            value={priorityFilter}
            onValueChange={setPriorityFilter}
          >
            <SelectTrigger>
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
        <div className="text-center py-10 border rounded-lg bg-background shadow-sm">
          <h3 className="text-lg font-medium">No hay tickets cerrados</h3>
          <p className="text-muted-foreground mt-2">
            No se encontraron tickets cerrados que coincidan con los filtros seleccionados
          </p>
        </div>
      )}
    </div>
  );
}