import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useTicketContext } from "@/context/TicketContext";
import { Ticket } from "@/types";
import { CalendarIcon, Clock, User, EyeIcon, FolderIcon, LayersIcon, ListIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

interface TicketCardProps {
  ticket: Ticket;
}

export function TicketCard({ ticket }: TicketCardProps) {
  const { tickets } = useTicketContext();
  
  const priorityColorMap = {
    low: "bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900/40 dark:text-green-300 dark:hover:bg-green-900/60",
    medium: "bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-900/40 dark:text-blue-300 dark:hover:bg-blue-900/60",
    high: "bg-orange-100 text-orange-800 hover:bg-orange-200 dark:bg-orange-900/40 dark:text-orange-300 dark:hover:bg-orange-900/60",
    critical: "bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-900/40 dark:text-red-300 dark:hover:bg-red-900/60",
  };

  const statusColorMap = {
    open: "bg-purple-100 text-purple-800 hover:bg-purple-200 dark:bg-purple-900/40 dark:text-purple-300 dark:hover:bg-purple-900/60",
    "in-progress": "bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:hover:bg-amber-900/60",
    resolved: "bg-cyan-100 text-cyan-800 hover:bg-cyan-200 dark:bg-cyan-900/40 dark:text-cyan-300 dark:hover:bg-cyan-900/60",
    closed: "bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700",
  };
  
  const ticketTypeColorMap = {
    general: "bg-indigo-100 text-indigo-800 hover:bg-indigo-200 dark:bg-indigo-900/40 dark:text-indigo-300 dark:hover:bg-indigo-900/60",
    subtask: "bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300 dark:hover:bg-emerald-900/60",
    task: "bg-violet-100 text-violet-800 hover:bg-violet-200 dark:bg-violet-900/40 dark:text-violet-300 dark:hover:bg-violet-900/60",
  };
  
  const ticketTypeIcons = {
    general: <FolderIcon className="h-3 w-3 mr-1" />,
    subtask: <LayersIcon className="h-3 w-3 mr-1" />,
    task: <ListIcon className="h-3 w-3 mr-1" />,
  };
  
  const ticketTypeLabels = {
    general: "General",
    subtask: "Subtarea",
    task: "Tarea",
  };

  const formattedDate = formatDistanceToNow(new Date(ticket.createdAt), { 
    addSuffix: true,
    locale: es
  });
  
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <CardTitle className="truncate">{ticket.title}</CardTitle>
          <Badge
            className={
              priorityColorMap[ticket.priority as keyof typeof priorityColorMap]
            }
          >
            {ticket.priority === "low" && "Baja"}
            {ticket.priority === "medium" && "Media"}
            {ticket.priority === "high" && "Alta"}
            {ticket.priority === "critical" && "Crítica"}
          </Badge>
        </div>
        <CardDescription className="line-clamp-2">
          {ticket.description}
        </CardDescription>
      </CardHeader>
      <CardContent className="pb-2">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center text-xs">
              <Clock className="mr-1 h-3.5 w-3.5 opacity-70" /> 
              {formattedDate}
            </div>
            <Badge
              className={
                statusColorMap[ticket.status as keyof typeof statusColorMap]
              }
            >
              {ticket.status === "open" && "Abierto"}
              {ticket.status === "in-progress" && "En Curso"}
              {ticket.status === "resolved" && "Resuelto"}
              {ticket.status === "closed" && "Cerrado"}
            </Badge>
          </div>
          
          <div className="flex flex-wrap gap-1.5 items-center text-xs">
            <Badge
              variant="outline"
              className={ticketTypeColorMap[ticket.ticketType as keyof typeof ticketTypeColorMap]}
            >
              {ticketTypeIcons[ticket.ticketType as keyof typeof ticketTypeIcons]}
              {ticketTypeLabels[ticket.ticketType as keyof typeof ticketTypeLabels]}
            </Badge>
            
            {ticket.parentId && (
              <span className="text-muted-foreground text-xs">
                Pertenece a: {(() => {
                  // Find the parent ticket to get its title
                  const parentTicket = tickets.find(t => t.id === ticket.parentId);
                  return parentTicket ? parentTicket.title.substring(0, 15) + (parentTicket.title.length > 15 ? "..." : "") : ticket.parentId.substring(0, 7);
                })()}
              </span>
            )}
            
            {ticket.ticketType === "general" && ticket.children && ticket.children.length > 0 && (
              <span className="text-blue-500 dark:text-blue-400 text-xs">
                Subtareas: {ticket.children.length}
              </span>
            )}
            
            {ticket.ticketType === "subtask" && ticket.children && ticket.children.length > 0 && (
              <span className="text-emerald-500 dark:text-emerald-400 text-xs">
                Tareas: {ticket.children.length}
              </span>
            )}
          </div>
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-2 justify-between text-xs">
          <div className="flex items-center gap-1">
            <CalendarIcon className="h-3.5 w-3.5 opacity-70" />
            <span>
              Creado: <span className="font-medium">{ticket.createdBy.name}</span>
            </span>
          </div>
          {ticket.assignedTo ? (
            <div className="flex items-center gap-1">
              <User className="h-3.5 w-3.5 opacity-70" />
              <span>
                Asignado: <span className="font-medium">{ticket.assignedTo.name}</span>
              </span>
            </div>
          ) : (
            <span className="text-xs text-muted-foreground">No asignado</span>
          )}
        </div>
      </CardContent>
      <CardFooter className="border-t py-2">
        <Button variant="outline" size="sm" className="w-full h-8 text-xs" asChild>
          <Link to={`/ticket/${ticket.id}`}>
            <EyeIcon className="h-3.5 w-3.5 mr-1" />
            Ver detalles
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}