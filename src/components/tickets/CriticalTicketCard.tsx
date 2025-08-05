import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EyeIcon, PlusCircleIcon, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Ticket } from '@/types';

interface CriticalTicketCardProps {
  task: Ticket;
  subtasks?: Ticket[];
  progress: number;
  taskTypeIcons: Record<string, React.ReactNode>;
  statusColorMap: Record<string, string>;
}

const CriticalTicketCard: React.FC<CriticalTicketCardProps> = ({
  task,
  subtasks = [],
  progress,
  taskTypeIcons,
  statusColorMap
}) => {
  const isCritical = task.priority === 'critical';

  return (
    <Card 
      key={task.id} 
      className={`mb-4 h-full ${
        isCritical 
          ? 'border-2 bg-[hsl(var(--critical-card))] border-[hsl(var(--critical-border))] shadow-lg' 
          : ''
      }`}
    >
      <CardHeader className="pb-2">
        <div className="flex flex-col lg:flex-row justify-between items-start gap-3">
          <div className="flex-1 min-w-0 max-w-full">
            <CardTitle className={`text-base lg:text-lg flex items-center truncate max-w-full ${
              isCritical ? 'text-[hsl(var(--critical-text))]' : ''
            }`}>
              {isCritical && <AlertTriangle className="h-4 w-4 mr-1 text-red-600 flex-shrink-0" />}
              <span className="flex-shrink-0">{taskTypeIcons[task.ticketType]}</span>
              <span className="ml-1 truncate max-w-full">{task.title}</span>
            </CardTitle>
            <CardDescription className="mt-1 text-xs lg:text-sm line-clamp-2 break-words">
              {task.description}
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-1 flex-shrink-0 mt-2 lg:mt-0 self-start">
            {isCritical && (
              <Badge variant="destructive" className="bg-red-600 hover:bg-red-700 dark:bg-red-800 dark:text-red-200 dark:hover:bg-red-700 whitespace-nowrap text-xs lg:text-sm">
                CRÍTICO
              </Badge>
            )}
            <Badge className={`${statusColorMap[task.status as keyof typeof statusColorMap]} whitespace-nowrap text-xs lg:text-sm`}>
              {task.status === "open" && "Abierto"}
              {task.status === "in-progress" && "En Progreso"}
              {task.status === "resolved" && "Resuelto"}
              {task.status === "closed" && "Cerrado"}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {subtasks.length > 0 && (
          <div>
            <h4 className="font-medium text-xs lg:text-sm mb-2">Subtareas ({subtasks.length})</h4>
            <ul className="space-y-1">
              {subtasks.slice(0, 3).map(subtask => (
                <li key={subtask.id}>
                  <Link
                    to={`/ticket/${subtask.id}`}
                    className="flex items-center justify-between p-1 lg:p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md group"
                  >
                    <div className="flex items-center min-w-0 flex-1 mr-1 max-w-[65%] lg:max-w-[70%]">
                      <span className="flex-shrink-0 h-3 w-3 lg:h-4 lg:w-4">{taskTypeIcons[subtask.ticketType]}</span>
                      <span className="ml-1 lg:ml-2 truncate text-xs lg:text-sm max-w-full">{subtask.title}</span>
                    </div>
                    <Badge 
                      variant="outline"
                      className={`${statusColorMap[subtask.status as keyof typeof statusColorMap]} whitespace-nowrap text-xs flex-shrink-0`}
                    >
                      {subtask.status === "open" && "Abierto"}
                      {subtask.status === "in-progress" && "En Progreso"}
                      {subtask.status === "resolved" && "Resuelto"}
                      {subtask.status === "closed" && "Cerrado"}
                    </Badge>
                  </Link>
                </li>
              ))}
              {subtasks.length > 3 && (
                <li className="text-center text-sm text-muted-foreground pt-2">
                  {subtasks.length - 3} más...
                </li>
              )}
            </ul>
          </div>
        )}
        
        <div className="mt-3 lg:mt-4">
          <div className="flex justify-between text-xs lg:text-sm mb-1">
            <span>Progreso:</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 lg:h-2.5">
            <div 
              className={`h-1.5 lg:h-2.5 rounded-full ${
                isCritical ? 'bg-red-500' : 'bg-primary'
              }`}
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex flex-col justify-between gap-1 pt-2 lg:pt-4">
        <Button 
          variant="outline" 
          size="sm"
          className="w-full text-xs lg:text-sm py-1 h-auto lg:h-8"
          asChild
        >
          <Link to={`/ticket/${task.id}`} onClick={(e) => {
            e.preventDefault();
            // Close any dialogs that might be open first
            setTimeout(() => {
              window.location.href = `/ticket/${task.id}`;
            }, 0);
          }}>
            <EyeIcon className="mr-1 h-3 w-3 lg:h-4 lg:w-4" />
            Ver Detalles
          </Link>
        </Button>
        
        {task.ticketType === "general" && (
          <Button 
            variant="ghost" 
            size="sm"
            className="w-full text-xs lg:text-sm py-1 h-auto lg:h-8 mt-1"
            asChild
          >
            <Link to={`/new-ticket?parentId=${task.id}&type=subtask`} onClick={(e) => {
              e.preventDefault();
              // Close any dialogs that might be open first
              setTimeout(() => {
                window.location.href = `/new-ticket?parentId=${task.id}&type=subtask`;
              }, 0);
            }}>
              <PlusCircleIcon className="mr-1 h-3 w-3 lg:h-4 lg:w-4" />
              Añadir Subtarea
            </Link>
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};

export default CriticalTicketCard;