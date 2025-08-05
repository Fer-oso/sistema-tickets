import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue 
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useTicketContext } from "@/context/TicketContext";
import { Ticket, TicketType } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { FolderIcon, LayersIcon, ListIcon } from "lucide-react";

const formSchema = z.object({
  title: z.string().min(5, {
    message: "El título debe tener al menos 5 caracteres",
  }),
  description: z.string().min(10, {
    message: "La descripción debe tener al menos 10 caracteres",
  }),
  priority: z.enum(["low", "medium", "high", "critical"], {
    required_error: "Por favor selecciona una prioridad",
  }),
  status: z.enum(["open", "in-progress", "resolved", "closed"], {
    required_error: "Por favor selecciona un estado",
  }),
  assignedToId: z.string().optional(),
  ticketType: z.enum(["general", "subtask", "task"], {
    required_error: "Por favor selecciona un tipo de ticket",
  }),
});

type TicketFormValues = z.infer<typeof formSchema>;

interface TicketFormProps {
  mode: "create" | "edit";
}

export const TicketForm = ({ mode }: TicketFormProps) => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const parentId = searchParams.get("parentId");
  const suggestedType = searchParams.get("type") as TicketType | null;
  
  const { 
    tickets, 
    users, 
    currentUser, 
    createTicket, 
    createSubtask, 
    createChildTask, 
    updateTicket,
    getTicketById 
  } = useTicketContext();
  
  const ticket = id ? tickets.find((t) => t.id === id) : undefined;
  const parentTicket = parentId ? getTicketById(parentId) : undefined;
  
  const getDefaultTicketType = (): TicketType => {
    if (suggestedType) return suggestedType;
    if (mode === "edit" && ticket) return ticket.ticketType;
    if (parentTicket) {
      return parentTicket.ticketType === "general" ? "subtask" : "task";
    }
    return "general";
  };
  
  const form = useForm<TicketFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      priority: "medium",
      status: "open",
      assignedToId: undefined,
      ticketType: getDefaultTicketType(),
    },
  });

  useEffect(() => {
    if (mode === "edit" && ticket) {
      form.reset({
        title: ticket.title,
        description: ticket.description,
        priority: ticket.priority,
        status: ticket.status,
        assignedToId: ticket.assignedTo?.id,
        ticketType: ticket.ticketType,
      });
    }
  }, [form, mode, ticket]);

  const onSubmit = (values: TicketFormValues) => {
    if (!currentUser) return;

    const assignedTo = values.assignedToId && values.assignedToId !== "unassigned"
      ? values.assignedToId === "self" 
        ? currentUser 
        : users.find((u) => u.id === values.assignedToId)
      : undefined;
      
    const baseTicket = {
      title: values.title,
      description: values.description,
      priority: values.priority,
      status: values.status,
      ticketType: values.ticketType,
      createdBy: currentUser,
      assignedTo,
      comments: []
    };
    
    try {
      if (mode === "create") {
        // Create the ticket based on its type and parent relationship
        let newTicketId: string;
        
        if (parentId && parentTicket) {
          if (parentTicket.ticketType === "general" && values.ticketType === "subtask") {
            newTicketId = createSubtask(parentId, baseTicket);
          } else if (parentTicket.ticketType === "subtask" && values.ticketType === "task") {
            newTicketId = createChildTask(parentId, baseTicket);
          } else {
            newTicketId = createTicket({
              ...baseTicket,
              children: [],
            });
          }
        } else {
          newTicketId = createTicket({
            ...baseTicket,
            children: [],
          });
        }
        
        // Navigate to the tickets page
        navigate(`/tickets`);
      } else if (mode === "edit" && id) {
        updateTicket(id, {
          title: values.title,
          description: values.description,
          priority: values.priority,
          status: values.status,
          ticketType: values.ticketType,
          assignedTo,
        });
        
        navigate(`/tickets/${id}`);
      }
    } catch (error) {
      console.error("Error al crear/editar el ticket:", error);
      // Aquí se podría mostrar un mensaje de error al usuario
    }
  };

  // Filter users to show only agents for assignment
  const agentUsers = users.filter(user => user.role === "agent");
  
  // Determine available ticket types based on current context
  const availableTicketTypes = () => {
    if (mode === "edit") {
      return [ticket?.ticketType || "general"]; // Can't change type when editing
    }
    
    if (parentTicket) {
      return parentTicket.ticketType === "general" 
        ? ["subtask"] 
        : ["task"];
    }
    
    return ["general", "subtask", "task"];
  };
  
  const typeIconMap = {
    general: <FolderIcon className="h-4 w-4 mr-2" />,
    subtask: <LayersIcon className="h-4 w-4 mr-2" />,
    task: <ListIcon className="h-4 w-4 mr-2" />,
  };
  
  const getTicketTypeName = (type: TicketType) => {
    switch (type) {
      case "general": return "Tarea General";
      case "subtask": return "Subtarea";
      case "task": return "Tarea";
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">
        {mode === "create" ? "Crear nuevo ticket" : "Editar ticket"}
        {parentTicket && mode === "create" && (
          <Badge variant="outline" className="ml-2">
            Relacionado con: {parentTicket.title}
          </Badge>
        )}
      </h2>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="ticketType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tipo de Ticket</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  disabled={mode === "edit" || availableTicketTypes().length === 1}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione el tipo de ticket">
                        {field.value && (
                          <div className="flex items-center">
                            {typeIconMap[field.value as TicketType]}
                            {getTicketTypeName(field.value as TicketType)}
                          </div>
                        )}
                      </SelectValue>
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {availableTicketTypes().map(type => (
                      <SelectItem key={type} value={type}>
                        <div className="flex items-center">
                          {typeIconMap[type as TicketType]}
                          {getTicketTypeName(type as TicketType)}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {parentTicket && (
                  <FormDescription>
                    {parentTicket.ticketType === "general" 
                      ? "Creando una subtarea para una tarea general" 
                      : "Creando una tarea para una subtarea"}
                  </FormDescription>
                )}
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Título</FormLabel>
                <FormControl>
                  <Input placeholder="Ingrese el título del ticket" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Descripción</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Describa el problema o la solicitud detalladamente"
                    {...field}
                    rows={5}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="priority"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Prioridad</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccione la prioridad" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="low">Baja</SelectItem>
                      <SelectItem value="medium">Media</SelectItem>
                      <SelectItem value="high">Alta</SelectItem>
                      <SelectItem value="critical">Crítica</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Estado</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccione el estado" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="open">Abierto</SelectItem>
                      <SelectItem value="in-progress">En Progreso</SelectItem>
                      <SelectItem value="resolved">Resuelto</SelectItem>
                      <SelectItem value="closed">Cerrado</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="assignedToId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Asignar a</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione un agente (opcional)" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="unassigned">Sin asignar</SelectItem>
                    {/* Opción para asignarse a sí mismo (María López) */}
                    <SelectItem value="self" className="font-medium text-blue-600">
                      Asignar a mí (María López)
                    </SelectItem>
                    {agentUsers.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex gap-4 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(-1)}
            >
              Cancelar
            </Button>
            <Button type="submit">
              {mode === "create" ? "Crear Ticket" : "Guardar Cambios"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default TicketForm;