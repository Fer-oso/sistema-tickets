import { TicketCard } from "@/components/tickets/TicketCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTicketContext } from "@/context/TicketContext";
import { useState } from "react";
import { Ticket, User } from "@/types";

export default function LeaderView() {
  const { tickets, users, currentUser } = useTicketContext();
  const [selectedAgentId, setSelectedAgentId] = useState<string>("all");
  
  // Only agents that are on the leader's team
  const teamMembers = users.filter(user => 
    user.role === "agent" && 
    user.teamId === currentUser?.teamId
  );
  
  // Filter tickets that belong to the leader's team members
  const teamTickets = tickets.filter(ticket => {
    if (!ticket.assignedTo) return false;
    const agent = users.find(user => user.id === ticket.assignedTo?.id);
    return agent?.teamId === currentUser?.teamId;
  });
  
  // Filter based on selected agent
  const filteredTickets = selectedAgentId === "all" 
    ? teamTickets 
    : teamTickets.filter(ticket => ticket.assignedTo?.id === selectedAgentId);
  
  // Categorize tickets by status
  const openTickets = filteredTickets.filter(ticket => ticket.status === "open");
  const inProgressTickets = filteredTickets.filter(ticket => ticket.status === "in-progress");
  const resolvedTickets = filteredTickets.filter(ticket => ticket.status === "resolved");
  const closedTickets = filteredTickets.filter(ticket => ticket.status === "closed");
  
  // Get statistics
  const criticalTickets = filteredTickets.filter(ticket => ticket.priority === "critical").length;
  const highPriorityTickets = filteredTickets.filter(ticket => ticket.priority === "high").length;
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Vista del Líder</h1>
        <p className="text-muted-foreground">
          Gestione y supervise los tickets de su equipo
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Tickets Críticos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{criticalTickets}</div>
            <p className="text-xs text-muted-foreground">
              Requieren atención inmediata
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Tickets de Alta Prioridad</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{highPriorityTickets}</div>
            <p className="text-xs text-muted-foreground">
              Necesitan ser atendidos pronto
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total de Tickets del Equipo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{teamTickets.length}</div>
            <p className="text-xs text-muted-foreground">
              Tickets asignados a miembros del equipo
            </p>
          </CardContent>
        </Card>
      </div>
      
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Tickets del Equipo</h2>
        <div className="w-[200px]">
          <Select
            value={selectedAgentId}
            onValueChange={setSelectedAgentId}
          >
            <SelectTrigger>
              <SelectValue placeholder="Filtrar por agente" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los agentes</SelectItem>
              {teamMembers.map((agent) => (
                <SelectItem key={agent.id} value={agent.id}>
                  {agent.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <Tabs defaultValue="all">
        <TabsList className="mb-4">
          <TabsTrigger value="all">Todos ({filteredTickets.length})</TabsTrigger>
          <TabsTrigger value="open">Abiertos ({openTickets.length})</TabsTrigger>
          <TabsTrigger value="in-progress">En Progreso ({inProgressTickets.length})</TabsTrigger>
          <TabsTrigger value="resolved">Resueltos ({resolvedTickets.length})</TabsTrigger>
          <TabsTrigger value="closed">Cerrados ({closedTickets.length})</TabsTrigger>
        </TabsList>
        
        <TabsContent value="all" className="mt-0">
          {filteredTickets.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTickets.map((ticket) => (
                <TicketCard key={ticket.id} ticket={ticket} />
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <h3 className="text-lg font-medium">No hay tickets</h3>
              <p className="text-muted-foreground">
                No hay tickets asignados a este equipo
              </p>
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="open" className="mt-0">
          {openTickets.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {openTickets.map((ticket) => (
                <TicketCard key={ticket.id} ticket={ticket} />
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <h3 className="text-lg font-medium">No hay tickets abiertos</h3>
              <p className="text-muted-foreground">
                No hay tickets abiertos para este equipo
              </p>
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="in-progress" className="mt-0">
          {inProgressTickets.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {inProgressTickets.map((ticket) => (
                <TicketCard key={ticket.id} ticket={ticket} />
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <h3 className="text-lg font-medium">No hay tickets en progreso</h3>
              <p className="text-muted-foreground">
                No hay tickets en progreso para este equipo
              </p>
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="resolved" className="mt-0">
          {resolvedTickets.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {resolvedTickets.map((ticket) => (
                <TicketCard key={ticket.id} ticket={ticket} />
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <h3 className="text-lg font-medium">No hay tickets resueltos</h3>
              <p className="text-muted-foreground">
                No hay tickets resueltos para este equipo
              </p>
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="closed" className="mt-0">
          {closedTickets.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {closedTickets.map((ticket) => (
                <TicketCard key={ticket.id} ticket={ticket} />
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <h3 className="text-lg font-medium">No hay tickets cerrados</h3>
              <p className="text-muted-foreground">
                No hay tickets cerrados para este equipo
              </p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}