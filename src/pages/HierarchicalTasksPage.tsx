import { useState, useEffect } from "react";
import { 
  ChevronRightIcon, 
  FolderIcon, 
  FolderPlusIcon, 
  LayersIcon, 
  ListIcon, 
  PlusCircleIcon,
  EyeIcon,
  SearchIcon,
  FilterIcon,
  CheckCircle2 
} from "lucide-react";
import { useTicketContext } from "@/context/TicketContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link, useNavigate } from "react-router-dom";
import TaskCreationDialog from "@/components/tasks/TaskCreationDialog";
import CriticalTicketCard from "@/components/tickets/CriticalTicketCard";
import { Ticket } from "@/types";

const HierarchicalTasksPage = () => {
  const { tickets } = useTicketContext();
  const navigate = useNavigate();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [sortOption, setSortOption] = useState<string>("newest");
  const [filteredTasks, setFilteredTasks] = useState<Ticket[]>([]);
  const [activeView, setActiveView] = useState<string>("all");
  
  // Get all top-level general tasks (no parent)
  const generalTasks = tickets.filter(ticket => 
    ticket.ticketType === "general" && !ticket.parentId
  );

  // Apply filters and search to tasks
  useEffect(() => {
    let result = generalTasks;

    // Apply search filter
    if (searchTerm) {
      const lowercasedSearch = searchTerm.toLowerCase();
      result = result.filter(task => 
        task.title.toLowerCase().includes(lowercasedSearch) || 
        task.description.toLowerCase().includes(lowercasedSearch)
      );
    }

    // Apply status filter
    if (statusFilter !== "all") {
      result = result.filter(task => task.status === statusFilter);
    }

    // Apply priority filter
    if (priorityFilter !== "all") {
      result = result.filter(task => task.priority === priorityFilter);
    }

    // Apply view type filter
    if (activeView === "inProgress") {
      result = result.filter(task => task.status === "in-progress");
    } else if (activeView === "completed") {
      result = result.filter(task => task.status === "resolved" || task.status === "closed");
    } else if (activeView === "open") {
      result = result.filter(task => task.status === "open");
    }

    // Apply sorting
    switch (sortOption) {
      case "newest":
        result = [...result].sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
      case "oldest":
        result = [...result].sort((a, b) => 
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
        break;
      case "priority": {
        const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
        result = [...result].sort((a, b) => 
          priorityOrder[a.priority as keyof typeof priorityOrder] - 
          priorityOrder[b.priority as keyof typeof priorityOrder]
        );
        break;
      }
    }

    setFilteredTasks(result);
  }, [generalTasks, searchTerm, statusFilter, priorityFilter, sortOption, activeView]);
  
  // Status colors
  const statusColorMap = {
    open: "bg-purple-100 text-purple-800",
    "in-progress": "bg-amber-100 text-amber-800",
    resolved: "bg-cyan-100 text-cyan-800",
    closed: "bg-gray-100 text-gray-800",
  };
  
  const taskTypeIcons = {
    general: <FolderIcon className="h-5 w-5" />,
    subtask: <LayersIcon className="h-5 w-5" />,
    task: <ListIcon className="h-5 w-5" />,
  };

  const getSubtasks = (parentId: string) => {
    return tickets.filter(ticket => ticket.parentId === parentId);
  };
  
  const getProgressStats = (task: Ticket) => {
    // Recursively get all descendants
    const getAllDescendants = (taskId: string): Ticket[] => {
      const directChildren = tickets.filter(t => t.parentId === taskId);
      let allDescendants = [...directChildren];
      
      for (const child of directChildren) {
        allDescendants = [...allDescendants, ...getAllDescendants(child.id)];
      }
      
      return allDescendants;
    };
    
    const descendants = getAllDescendants(task.id);
    
    if (descendants.length === 0) {
      // No subtasks, the progress is binary (0% or 100%)
      return task.status === "closed" || task.status === "resolved" ? 100 : 0;
    }
    
    // Count completed tasks
    const completedCount = descendants.filter(
      t => t.status === "closed" || t.status === "resolved"
    ).length;
    
    return Math.round((completedCount / descendants.length) * 100);
  };

  const renderTaskCard = (task: Ticket) => {
    const subtasks = getSubtasks(task.id);
    const progress = getProgressStats(task);
    
    return (
      <CriticalTicketCard
        key={task.id}
        task={task}
        subtasks={subtasks}
        progress={progress}
        taskTypeIcons={taskTypeIcons}
        statusColorMap={statusColorMap}
      />
    );
  };

  return (
    <div className="p-6">
      <div className="flex flex-col mb-6">
        <div className="flex flex-col lg:flex-row justify-between gap-4">
          <div className="max-w-full">
            <h1 className="text-2xl lg:text-3xl font-bold truncate">Tareas Jerárquicas</h1>
            <p className="text-muted-foreground text-sm lg:text-base">
              Visualiza y gestiona tareas generales, subtareas y tareas individuales
            </p>
          </div>
          <div className="flex flex-col xs:flex-row gap-2 mt-2 lg:mt-0 shrink-0">
            <Button 
              onClick={() => setShowCreateDialog(true)}
              variant="default"
              className="w-full xs:w-auto"
              size="sm"
            >
              <FolderPlusIcon className="mr-1 h-4 w-4" />
              <span className="whitespace-nowrap">Nueva Tarea</span>
            </Button>
            <Button 
              variant="outline"
              onClick={(e) => {
                e.preventDefault();
                // Close any dialogs first
                setTimeout(() => {
                  window.location.href = "/new-ticket?type=general";
                }, 0);
              }}
              className="w-full xs:w-auto"
              size="sm"
            >
              <span className="whitespace-nowrap">Formulario Completo</span>
            </Button>
          </div>
        </div>
        
        <div className="mt-6">
          <Tabs defaultValue="all" value={activeView} onValueChange={setActiveView} className="w-full">
            <TabsList className="grid grid-cols-2 xs:grid-cols-4 mb-6 gap-2 w-full">
              <TabsTrigger value="all">Todas</TabsTrigger>
              <TabsTrigger value="open">Abiertas</TabsTrigger>
              <TabsTrigger value="inProgress">En Progreso</TabsTrigger>
              <TabsTrigger value="completed">Completadas</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center gap-4 my-4">
          <div className="flex-1 relative">
            <SearchIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar tareas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          
          <div className="flex flex-wrap gap-2 w-full lg:w-auto justify-end shrink-0">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="flex items-center gap-1">
                  <FilterIcon className="h-4 w-4" />
                  <span>Estado</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Filtrar por Estado</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setStatusFilter("all")}>
                  {statusFilter === "all" && <CheckCircle2 className="h-4 w-4 mr-2" />}
                  Todos
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setStatusFilter("open")}>
                  {statusFilter === "open" && <CheckCircle2 className="h-4 w-4 mr-2" />}
                  Abiertos
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setStatusFilter("in-progress")}>
                  {statusFilter === "in-progress" && <CheckCircle2 className="h-4 w-4 mr-2" />}
                  En Progreso
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setStatusFilter("resolved")}>
                  {statusFilter === "resolved" && <CheckCircle2 className="h-4 w-4 mr-2" />}
                  Resueltos
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setStatusFilter("closed")}>
                  {statusFilter === "closed" && <CheckCircle2 className="h-4 w-4 mr-2" />}
                  Cerrados
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="flex items-center gap-1">
                  <FilterIcon className="h-4 w-4" />
                  <span>Prioridad</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Filtrar por Prioridad</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setPriorityFilter("all")}>
                  {priorityFilter === "all" && <CheckCircle2 className="h-4 w-4 mr-2" />}
                  Todas
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setPriorityFilter("low")}>
                  {priorityFilter === "low" && <CheckCircle2 className="h-4 w-4 mr-2" />}
                  Baja
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setPriorityFilter("medium")}>
                  {priorityFilter === "medium" && <CheckCircle2 className="h-4 w-4 mr-2" />}
                  Media
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setPriorityFilter("high")}>
                  {priorityFilter === "high" && <CheckCircle2 className="h-4 w-4 mr-2" />}
                  Alta
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setPriorityFilter("critical")}>
                  {priorityFilter === "critical" && <CheckCircle2 className="h-4 w-4 mr-2" />}
                  Crítica
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="flex items-center gap-1">
                  <FilterIcon className="h-4 w-4" />
                  <span>Ordenar</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Ordenar por</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setSortOption("newest")}>
                  {sortOption === "newest" && <CheckCircle2 className="h-4 w-4 mr-2" />}
                  Más recientes
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortOption("oldest")}>
                  {sortOption === "oldest" && <CheckCircle2 className="h-4 w-4 mr-2" />}
                  Más antiguas
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortOption("priority")}>
                  {sortOption === "priority" && <CheckCircle2 className="h-4 w-4 mr-2" />}
                  Prioridad
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {filteredTasks.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTasks.map(task => (
            <div key={task.id} className="h-full">
              {renderTaskCard(task)}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center p-12 border rounded-lg bg-muted/20">
          <h3 className="font-medium text-lg">No hay tareas generales</h3>
          <p className="text-muted-foreground mt-1">
            Crea una nueva tarea general para comenzar
          </p>
          <div className="flex space-x-2 justify-center mt-4">
            <Button 
              onClick={() => setShowCreateDialog(true)}
            >
              <FolderPlusIcon className="mr-2 h-4 w-4" />
              Nueva Tarea General
            </Button>
            <Button 
              variant="outline"
              onClick={(e) => {
                e.preventDefault();
                // Close any dialogs first
                setTimeout(() => {
                  window.location.href = "/new-ticket?type=general";
                }, 0);
              }}
            >
              Formulario Completo
            </Button>
          </div>
        </div>
      )}
      
      <TaskCreationDialog
        open={showCreateDialog}
        ticketType="general"
        onClose={() => setShowCreateDialog(false)}
      />
    </div>
  );
};

export default HierarchicalTasksPage;