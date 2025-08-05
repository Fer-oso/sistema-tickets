import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTicketContext } from '@/context/TicketContext';
import { TicketType } from '@/types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FolderIcon, LayersIcon, ListIcon } from 'lucide-react';

interface TaskCreationDialogProps {
  open: boolean;
  onClose: () => void;
  parentId?: string;
  ticketType: TicketType;
}

const TaskCreationDialog = ({ 
  open, 
  onClose, 
  parentId,
  ticketType 
}: TaskCreationDialogProps) => {
  const navigate = useNavigate();
  const { 
    createTicket, 
    createSubtask, 
    createChildTask,
    currentUser,
    users
  } = useTicketContext();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [assignedTo, setAssignedTo] = useState('unassigned');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getTypeLabel = (type: TicketType) => {
    switch (type) {
      case 'general': return 'Tarea General';
      case 'subtask': return 'Subtarea';
      case 'task': return 'Tarea';
    }
  };

  const getTypeIcon = (type: TicketType) => {
    switch (type) {
      case 'general': return <FolderIcon className="h-5 w-5" />;
      case 'subtask': return <LayersIcon className="h-5 w-5" />;
      case 'task': return <ListIcon className="h-5 w-5" />;
    }
  };

  // Redirect to the standard ticket creation form with prefilled parameters
  const handleRedirectToTicketForm = () => {
    const url = '/new-ticket';
    const params = new URLSearchParams();
    
    if (parentId) {
      params.append('parentId', parentId);
    }
    
    params.append('type', ticketType);
    
    onClose();
    navigate(`${url}?${params.toString()}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentUser || !title || !description || isSubmitting) {
      return;
    }

    try {
      setIsSubmitting(true);

      const assignedUser = (assignedTo && assignedTo !== 'unassigned') 
        ? users.find(u => u.id === assignedTo) 
        : undefined;

      const newTicket = {
        title,
        description,
        priority: priority as 'low' | 'medium' | 'high' | 'critical',
        status: 'open' as const,
        ticketType,
        createdBy: currentUser,
        assignedTo: assignedUser,
        comments: []
      };

      let newTicketId: string;
      
      if (parentId) {
        if (ticketType === 'subtask') {
          newTicketId = createSubtask(parentId, newTicket);
        } else if (ticketType === 'task') {
          newTicketId = createChildTask(parentId, newTicket);
        } else {
          // Fallback
          newTicketId = createTicket({
            ...newTicket,
            children: [],
          });
        }
      } else {
        newTicketId = createTicket({
          ...newTicket,
          children: [],
        });
      }

      // First close the dialog, then navigate
      onClose();
      navigate('/tickets');
    } catch (error) {
      console.error('Error creating ticket:', error);
      // If we encounter an error, redirect to the standard form
      handleRedirectToTicketForm();
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reset form when dialog opens
  const handleDialogChange = (open: boolean) => {
    if (!open) {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setAssignedTo('');
      setIsSubmitting(false);
      onClose();
    }
  };

  // Get leader users (including María López)
  const leaderUsers = users.filter(user => user.role === "leader");
  const agentUsers = users.filter(user => user.role === "agent");
  
  // Get María López specifically
  const mariaUser = users.find(user => user.id === "user-2"); // María López's ID

  return (
    <Dialog open={open} onOpenChange={handleDialogChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center">
              {getTypeIcon(ticketType)}
              <span className="ml-2">Crear {getTypeLabel(ticketType)}</span>
            </DialogTitle>
            <DialogDescription>
              {ticketType === 'general' 
                ? 'Las tareas generales pueden contener múltiples subtareas.' 
                : ticketType === 'subtask'
                  ? 'Las subtareas pueden contener múltiples tareas individuales.'
                  : 'Las tareas son los elementos más específicos del sistema.'}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Título</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ingrese un título"
                required
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="description">Descripción</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describa la tarea"
                rows={3}
                required
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="priority">Prioridad</Label>
                <Select 
                  value={priority} 
                  onValueChange={setPriority}
                >
                  <SelectTrigger id="priority">
                    <SelectValue placeholder="Seleccione la prioridad" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Baja</SelectItem>
                    <SelectItem value="medium">Media</SelectItem>
                    <SelectItem value="high">Alta</SelectItem>
                    <SelectItem value="critical">Crítica</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="assignedTo">Asignar a</Label>
                <Select 
                  value={assignedTo} 
                  onValueChange={setAssignedTo}
                >
                  <SelectTrigger id="assignedTo">
                    <SelectValue placeholder="Sin asignar" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unassigned">Sin asignar</SelectItem>
                    {mariaUser && (
                      <SelectItem value="user-2" className="font-medium text-blue-600">
                        Asignar a mí (María López)
                      </SelectItem>
                    )}
                    {agentUsers.map(user => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => handleRedirectToTicketForm()}
            >
              Formulario Completo
            </Button>
            <Button 
              type="submit" 
              disabled={!title || !description || isSubmitting}
            >
              {isSubmitting ? 'Creando...' : 'Crear'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default TaskCreationDialog;