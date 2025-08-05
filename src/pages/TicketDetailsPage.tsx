import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTicketContext } from '@/context/TicketContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { 
  ArrowLeft, 
  Calendar, 
  User, 
  Flag, 
  MessageSquare, 
  Edit, 
  Trash2,
  AlertTriangle,
  FolderIcon,
  LayersIcon,
  ListIcon
} from 'lucide-react';

const TicketDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { tickets, users } = useTicketContext();

  const ticket = tickets.find(t => t.id === id);
  const assignedUser = ticket ? users.find(u => u.id === ticket.assignedTo) : null;
  const createdByUser = ticket ? users.find(u => u.id === ticket.createdBy) : null;

  if (!ticket) {
    return (
      <div className="p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-muted-foreground mb-4">Ticket no encontrado</h1>
          <Button onClick={() => navigate('/tickets')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a Tickets
          </Button>
        </div>
      </div>
    );
  }

  const statusColorMap = {
    open: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
    "in-progress": "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300",
    resolved: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-300",
    closed: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
  };

  const priorityColorMap = {
    low: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
    medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
    high: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
    critical: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
  };

  const taskTypeIcons = {
    general: <FolderIcon className="h-5 w-5" />,
    subtask: <LayersIcon className="h-5 w-5" />,
    task: <ListIcon className="h-5 w-5" />,
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get subtasks if this is a parent ticket
  const subtasks = tickets.filter(t => t.parentId === ticket.id);
  
  // Get parent ticket if this is a subtask
  const parentTicket = ticket.parentId ? tickets.find(t => t.id === ticket.parentId) : null;

  const isCritical = ticket.priority === 'critical';

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col xs:flex-row items-start xs:items-center justify-between gap-4 mb-6">
        <Button variant="outline" onClick={() => navigate(-1)} className="w-full xs:w-auto">
          <ArrowLeft className="mr-2 h-4 w-4" />
          <span className="whitespace-nowrap">Volver</span>
        </Button>
        <div className="flex gap-2 w-full xs:w-auto">
          <Button variant="outline" asChild className="flex-1 xs:flex-auto">
            <Link to={`/edit-ticket/${ticket.id}`}>
              <Edit className="mr-2 h-4 w-4" />
              <span className="whitespace-nowrap">Editar</span>
            </Link>
          </Button>
          <Button variant="destructive" className="flex-1 xs:flex-auto">
            <Trash2 className="mr-2 h-4 w-4" />
            <span className="whitespace-nowrap">Eliminar</span>
          </Button>
        </div>
      </div>

      {/* Main Card */}
      <Card className={isCritical ? 'border-2 border-red-500 shadow-lg' : ''}>
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
            <div className="flex-1 min-w-0 max-w-full">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                {isCritical && <AlertTriangle className="h-6 w-6 text-red-600 flex-shrink-0" />}
                <span className="flex-shrink-0">{taskTypeIcons[ticket.ticketType]}</span>
                <CardTitle className={`text-xl sm:text-2xl ${isCritical ? 'text-red-600 dark:text-red-400' : ''} break-words`}>
                  {ticket.title}
                </CardTitle>
              </div>
              <CardDescription className="text-sm sm:text-base break-words">
                {ticket.description}
              </CardDescription>
            </div>
            <div className="flex gap-2 flex-wrap self-start">
              {isCritical && (
                <Badge variant="destructive" className="bg-red-600 hover:bg-red-700 whitespace-nowrap">
                  CRÍTICO
                </Badge>
              )}
              <Badge className={`${statusColorMap[ticket.status as keyof typeof statusColorMap]} whitespace-nowrap`}>
                {ticket.status === "open" && "Abierto"}
                {ticket.status === "in-progress" && "En Progreso"}
                {ticket.status === "resolved" && "Resuelto"}
                {ticket.status === "closed" && "Cerrado"}
              </Badge>
              <Badge className={`${priorityColorMap[ticket.priority as keyof typeof priorityColorMap]} whitespace-nowrap`}>
                {ticket.priority === "low" && "Baja"}
                {ticket.priority === "medium" && "Media"}
                {ticket.priority === "high" && "Alta"}
                {ticket.priority === "critical" && "Crítica"}
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Parent Ticket Info */}
          {parentTicket && (
            <div>
              <h3 className="font-medium mb-2">Ticket Padre:</h3>
              <Card className="bg-muted/50">
                <CardContent className="p-4">
                  <Link 
                    to={`/ticket/${parentTicket.id}`}
                    className="flex items-center gap-2 hover:text-primary min-w-0"
                  >
                    <span className="flex-shrink-0">{taskTypeIcons[parentTicket.ticketType]}</span>
                    <span className="font-medium truncate">{parentTicket.title}</span>
                  </Link>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Ticket Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="text-sm font-medium whitespace-nowrap">Asignado a:</span>
                <span className="break-all">{assignedUser?.name || 'No asignado'}</span>
              </div>
              
              <div className="flex flex-wrap items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="text-sm font-medium whitespace-nowrap">Creado por:</span>
                <span className="break-all">{createdByUser?.name || 'Desconocido'}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Flag className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="text-sm font-medium whitespace-nowrap">Tipo:</span>
                <span className="capitalize">{ticket.ticketType === "general" && "General"}
                {ticket.ticketType === "subtask" && "Subtarea"}
                {ticket.ticketType === "task" && "Tarea"}</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="text-sm font-medium whitespace-nowrap">Creado:</span>
                <span className="break-all">{formatDate(ticket.createdAt)}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="text-sm font-medium whitespace-nowrap">Actualizado:</span>
                <span className="break-all">{formatDate(ticket.updatedAt)}</span>
              </div>

              {ticket.dueDate && (
                <div className="flex flex-wrap items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <span className="text-sm font-medium whitespace-nowrap">Vencimiento:</span>
                  <span className="break-all">{formatDate(ticket.dueDate)}</span>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Subtasks */}
          {subtasks.length > 0 && (
            <div>
              <h3 className="font-medium mb-4">
                {ticket.ticketType === 'subtask' ? `Tareas (${subtasks.length})` : `Subtareas (${subtasks.length})`}
              </h3>
              <div className="space-y-2">
                {subtasks.map(subtask => (
                  <Card key={subtask.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <Link 
                          to={`/ticket/${subtask.id}`}
                          className="flex items-center gap-3 hover:text-primary flex-1 min-w-0 max-w-full"
                        >
                          <span className="flex-shrink-0">{taskTypeIcons[subtask.ticketType]}</span>
                          <div className="min-w-0 max-w-full">
                            <p className="font-medium truncate">{subtask.title}</p>
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {subtask.description}
                            </p>
                          </div>
                        </Link>
                        <div className="flex flex-wrap gap-2 mt-2 sm:mt-0">
                          <Badge className={`${statusColorMap[subtask.status as keyof typeof statusColorMap]} whitespace-nowrap`} variant="outline">
                            {subtask.status === "open" && "Abierto"}
                            {subtask.status === "in-progress" && "En Progreso"}
                            {subtask.status === "resolved" && "Resuelto"}
                            {subtask.status === "closed" && "Cerrado"}
                          </Badge>
                          <Badge className={`${priorityColorMap[subtask.priority as keyof typeof priorityColorMap]} whitespace-nowrap`} variant="outline">
                            {subtask.priority === "low" && "Baja"}
                            {subtask.priority === "medium" && "Media"}
                            {subtask.priority === "high" && "Alta"}
                            {subtask.priority === "critical" && "Crítica"}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          <Separator />

          {/* Comments Section */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <MessageSquare className="h-5 w-5" />
              <h3 className="font-medium">Comentarios</h3>
            </div>
            
            {ticket.comments && ticket.comments.length > 0 ? (
              <div className="space-y-4">
                {ticket.comments.map(comment => {
                  const commentUser = users.find(u => u.id === comment.userId);
                  return (
                    <Card key={comment.id} className="bg-muted/30">
                      <CardContent className="p-4">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span className="font-medium">{commentUser?.name || 'Usuario desconocido'}</span>
                          <span className="text-xs text-muted-foreground">
                            {formatDate(comment.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm break-words">{comment.content}</p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <p className="text-muted-foreground">No hay comentarios aún.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TicketDetailsPage;