import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useTicketContext } from "@/context/TicketContext";
import { Ticket, TicketType } from "@/types";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { 
  ChevronRightIcon, 
  FolderIcon, 
  LayersIcon, 
  ListIcon, 
  PencilIcon, 
  PlusCircleIcon, 
  Trash2Icon 
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import TaskCreationDialog from "../tasks/TaskCreationDialog";

interface TicketDetailsProps {
  ticket: Ticket;
}

export const TicketDetails = ({ ticket }: TicketDetailsProps) => {
  const { 
    addComment, 
    deleteTicket, 
    getChildTickets, 
    getTicketPath, 
    getTicketById 
  } = useTicketContext();
  const [commentText, setCommentText] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const navigate = useNavigate();

  // Get related tickets
  const childTickets = getChildTickets(ticket.id);
  const ticketPath = getTicketPath(ticket.id);
  const parentTicket = ticket.parentId ? getTicketById(ticket.parentId) : null;

  const priorityColorMap = {
    low: "bg-green-100 text-green-800",
    medium: "bg-blue-100 text-blue-800",
    high: "bg-orange-100 text-orange-800",
    critical: "bg-red-100 text-red-800",
  };

  const statusColorMap = {
    open: "bg-purple-100 text-purple-800",
    "in-progress": "bg-amber-100 text-amber-800",
    resolved: "bg-cyan-100 text-cyan-800",
    closed: "bg-gray-100 text-gray-800",
  };

  const typeColorMap = {
    general: "bg-indigo-100 text-indigo-800",
    subtask: "bg-teal-100 text-teal-800",
    task: "bg-violet-100 text-violet-800",
  };

  const typeIconMap = {
    general: <FolderIcon className="h-4 w-4 mr-1" />,
    subtask: <LayersIcon className="h-4 w-4 mr-1" />,
    task: <ListIcon className="h-4 w-4 mr-1" />,
  };

  const handleDeleteTicket = () => {
    if (window.confirm("¿Estás seguro de que deseas eliminar este ticket?")) {
      deleteTicket(ticket.id);
      navigate("/tickets");
    }
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (commentText.trim()) {
      addComment(ticket.id, commentText);
      setCommentText("");
    }
  };

  const canAddChild = () => {
    // Can add subtasks to general tasks, and tasks to subtasks
    if (ticket.ticketType === "general") return "subtask";
    if (ticket.ticketType === "subtask") return "task";
    return null;
  };

  const getTicketTypeName = (type: TicketType) => {
    switch (type) {
      case "general": return "Tarea General";
      case "subtask": return "Subtarea";
      case "task": return "Tarea";
    }
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb Path */}
      {ticketPath.length > 1 && (
        <nav className="flex mb-4 text-sm text-muted-foreground overflow-x-auto">
          {ticketPath.map((pathTicket, index) => (
            <div key={pathTicket.id} className="flex items-center">
              {index > 0 && <ChevronRightIcon className="mx-1 h-4 w-4" />}
              <Link 
                to={`/tickets/${pathTicket.id}`}
                className={`whitespace-nowrap hover:text-primary ${pathTicket.id === ticket.id ? 'text-primary font-medium' : ''}`}
              >
                {pathTicket.title}
              </Link>
            </div>
          ))}
        </nav>
      )}

      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge className={typeColorMap[ticket.ticketType as keyof typeof typeColorMap]}>
              <div className="flex items-center">
                {typeIconMap[ticket.ticketType as keyof typeof typeIconMap]}
                {getTicketTypeName(ticket.ticketType)}
              </div>
            </Badge>
            <h1 className="text-3xl font-bold">{ticket.title}</h1>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <Badge
              className={
                priorityColorMap[ticket.priority as keyof typeof priorityColorMap]
              }
            >
              {ticket.priority === "low" && "Prioridad: Baja"}
              {ticket.priority === "medium" && "Prioridad: Media"}
              {ticket.priority === "high" && "Prioridad: Alta"}
              {ticket.priority === "critical" && "Prioridad: Crítica"}
            </Badge>
            <Badge
              className={
                statusColorMap[ticket.status as keyof typeof statusColorMap]
              }
            >
              {ticket.status === "open" && "Estado: Abierto"}
              {ticket.status === "in-progress" && "Estado: En Progreso"}
              {ticket.status === "resolved" && "Estado: Resuelto"}
              {ticket.status === "closed" && "Estado: Cerrado"}
            </Badge>
          </div>
        </div>
        <div className="flex gap-2">
          {canAddChild() && (
            <Button 
              variant="outline"
              onClick={() => setShowCreateDialog(true)}
            >
              <PlusCircleIcon className="h-4 w-4 mr-2" />
              {canAddChild() === "subtask" ? "Agregar Subtarea" : "Agregar Tarea"}
            </Button>
          )}
          <Button 
            variant="outline" 
            size="icon"
            onClick={() => navigate(`/tickets/${ticket.id}/edit`)}
          >
            <PencilIcon className="h-4 w-4" />
          </Button>
          <Button 
            variant="destructive" 
            size="icon"
            onClick={handleDeleteTicket}
          >
            <Trash2Icon className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Ticket Details Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Detalles del Ticket</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-medium mb-1">Descripción:</h3>
            <p className="text-muted-foreground whitespace-pre-wrap">
              {ticket.description}
            </p>
          </div>
          
          {/* Hierarchical information */}
          {parentTicket && (
            <div>
              <h3 className="font-medium mb-1">Parte de:</h3>
              <Link 
                to={`/tickets/${parentTicket.id}`}
                className="text-primary hover:underline flex items-center"
              >
                <div className="flex items-center gap-2">
                  {typeIconMap[parentTicket.ticketType as keyof typeof typeIconMap]}
                  {parentTicket.title}
                </div>
              </Link>
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="font-medium mb-1">Creado por:</h3>
              <div className="flex items-center gap-2">
                {ticket.createdBy.avatar ? (
                  <img
                    src={ticket.createdBy.avatar}
                    alt={ticket.createdBy.name}
                    className="h-6 w-6 rounded-full"
                  />
                ) : (
                  <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
                    {ticket.createdBy.name.charAt(0)}
                  </div>
                )}
                <span>{ticket.createdBy.name} ({ticket.createdBy.role === "leader" ? "Líder" : ticket.createdBy.role === "admin" ? "Admin" : "Agente"})</span>
              </div>
            </div>

            <div>
              <h3 className="font-medium mb-1">Asignado a:</h3>
              {ticket.assignedTo ? (
                <div className="flex items-center gap-2">
                  {ticket.assignedTo.avatar ? (
                    <img
                      src={ticket.assignedTo.avatar}
                      alt={ticket.assignedTo.name}
                      className="h-6 w-6 rounded-full"
                    />
                  ) : (
                    <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
                      {ticket.assignedTo.name.charAt(0)}
                    </div>
                  )}
                  <span>{ticket.assignedTo.name}</span>
                </div>
              ) : (
                <span className="text-muted-foreground">No asignado</span>
              )}
            </div>

            <div>
              <h3 className="font-medium mb-1">Fecha de creación:</h3>
              <p className="text-muted-foreground">
                {format(new Date(ticket.createdAt), "PPpp", { locale: es })}
              </p>
            </div>

            <div>
              <h3 className="font-medium mb-1">Última actualización:</h3>
              <p className="text-muted-foreground">
                {format(new Date(ticket.updatedAt), "PPpp", { locale: es })}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Child tickets (if any) */}
      {childTickets.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {ticket.ticketType === 'general' ? 'Subtareas' : 'Tareas Relacionadas'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {childTickets.map(childTicket => (
                <li key={childTicket.id}>
                  <Link 
                    to={`/tickets/${childTicket.id}`}
                    className="p-2 hover:bg-gray-100 rounded-md flex items-center justify-between group"
                  >
                    <div className="flex items-center">
                      <Badge className={statusColorMap[childTicket.status as keyof typeof statusColorMap]} variant="outline">
                        {childTicket.status}
                      </Badge>
                      <span className="ml-3">{childTicket.title}</span>
                    </div>
                    <ChevronRightIcon className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Comments */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Comentarios</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {ticket.comments && ticket.comments.length > 0 ? (
            <div className="space-y-4">
              {ticket.comments.map((comment) => (
                <div key={comment.id} className="border p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {comment.user.avatar ? (
                        <img
                          src={comment.user.avatar}
                          alt={comment.user.name}
                          className="h-6 w-6 rounded-full"
                        />
                      ) : (
                        <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
                          {comment.user.name.charAt(0)}
                        </div>
                      )}
                      <span className="font-medium">{comment.user.name}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {format(new Date(comment.createdAt), "PPpp", { locale: es })}
                    </span>
                  </div>
                  <p className="whitespace-pre-wrap">{comment.content}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No hay comentarios para este ticket.</p>
          )}

          <Separator className="my-4" />

          <form onSubmit={handleSubmitComment} className="space-y-4">
            <Textarea
              placeholder="Escribe un comentario..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              rows={3}
            />
            <div className="flex justify-end">
              <Button type="submit" disabled={!commentText.trim()}>
                Añadir Comentario
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
      
      {/* Task Creation Dialog */}
      {showCreateDialog && (
        <TaskCreationDialog
          open={showCreateDialog}
          parentId={ticket.id}
          ticketType={canAddChild() || "general"}
          onClose={() => setShowCreateDialog(false)}
        />
      )}
    </div>
  );
};

export default TicketDetails;