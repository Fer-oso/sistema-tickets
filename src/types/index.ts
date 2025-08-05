// Define types for the ticket management system

export type User = {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'leader' | 'agent' | 'support';
  avatar?: string;
  department?: string;
  position?: string;
};

export type TicketStatus = 'open' | 'in-progress' | 'resolved' | 'closed';

export type TicketPriority = 'low' | 'medium' | 'high' | 'critical';

export type TicketType = 'general' | 'subtask' | 'task';

export type Ticket = {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  ticketType: TicketType;
  parentId?: string; // ID of parent ticket (if this is a subtask or task)
  createdAt: string;
  updatedAt: string;
  createdBy: User;
  assignedTo?: User;
  comments?: Comment[];
  children?: string[]; // IDs of child tickets
  tags?: string[];
  estimatedTime?: string;
  category?: string;
};

export type Comment = {
  id: string;
  content: string;
  createdAt: string;
  user: User;
};