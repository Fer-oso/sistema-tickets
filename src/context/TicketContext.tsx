import { Ticket, TicketType, User } from "@/types";
import { tickets as initialTickets, users as initialUsers } from "@/data/mockData";
import React, { createContext, useContext, useState, useCallback } from "react";

interface TicketContextProps {
  tickets: Ticket[];
  users: User[];
  currentUser: User | null;
  createTicket: (ticket: Omit<Ticket, "id" | "createdAt" | "updatedAt">) => string;
  updateTicket: (id: string, ticket: Partial<Ticket>) => void;
  deleteTicket: (id: string) => void;
  assignTicket: (ticketId: string, userId: string) => void;
  addComment: (ticketId: string, content: string) => void;
  setCurrentUser: (user: User | null) => void;
  createSubtask: (parentId: string, subtask: Omit<Ticket, "id" | "createdAt" | "updatedAt" | "parentId">) => string;
  createChildTask: (parentId: string, task: Omit<Ticket, "id" | "createdAt" | "updatedAt" | "parentId">) => string;
  getChildTickets: (parentId: string) => Ticket[];
  getGeneralTasks: () => Ticket[];
  getTicketById: (id: string) => Ticket | undefined;
  getTicketPath: (ticketId: string) => Ticket[];
}

const TicketContext = createContext<TicketContextProps | undefined>(undefined);

export const TicketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tickets, setTickets] = useState<Ticket[]>(initialTickets);
  const [users] = useState<User[]>(initialUsers);
  const [currentUser, setCurrentUser] = useState<User | null>(initialUsers[1]); // Default to a leader user

  // Helper function to generate a new ticket ID
  const generateTicketId = () => `ticket-${Math.floor(Math.random() * 10000)}`;

  const createTicket = useCallback((ticket: Omit<Ticket, "id" | "createdAt" | "updatedAt">) => {
    const newId = generateTicketId();
    const newTicket: Ticket = {
      ...ticket,
      id: newId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      children: ticket.children || [],
    };
    setTickets(prevTickets => [...prevTickets, newTicket]);
    return newId;
  }, []);

  const updateTicket = useCallback((id: string, updatedTicket: Partial<Ticket>) => {
    setTickets((prevTickets) =>
      prevTickets.map((ticket) =>
        ticket.id === id
          ? { ...ticket, ...updatedTicket, updatedAt: new Date().toISOString() }
          : ticket
      )
    );
  }, []);

  const deleteTicket = useCallback((id: string) => {
    // First find the ticket to be deleted
    const ticketToDelete = tickets.find(t => t.id === id);
    if (!ticketToDelete) return;

    // If it has a parent, remove it from the parent's children list
    if (ticketToDelete.parentId) {
      const parentTicket = tickets.find(t => t.id === ticketToDelete.parentId);
      if (parentTicket && parentTicket.children) {
        updateTicket(parentTicket.id, {
          children: parentTicket.children.filter(childId => childId !== id)
        });
      }
    }

    // Recursively delete all children
    const deleteChildrenRecursively = (ticketId: string) => {
      const ticket = tickets.find(t => t.id === ticketId);
      if (ticket && ticket.children && ticket.children.length > 0) {
        ticket.children.forEach(childId => deleteChildrenRecursively(childId));
      }
      setTickets(prevTickets => prevTickets.filter(t => t.id !== ticketId));
    };

    // Execute deletion
    deleteChildrenRecursively(id);
  }, [tickets]);

  const assignTicket = useCallback((ticketId: string, userId: string) => {
    const user = users.find((u) => u.id === userId);
    if (user) {
      updateTicket(ticketId, { assignedTo: user });
    }
  }, [users, updateTicket]);

  const addComment = useCallback((ticketId: string, content: string) => {
    if (!currentUser) return;
    
    const newComment = {
      id: `comment-${Math.random().toString(36).substr(2, 9)}`,
      content,
      createdAt: new Date().toISOString(),
      user: currentUser,
    };

    setTickets((prevTickets) =>
      prevTickets.map((ticket) =>
        ticket.id === ticketId
          ? {
              ...ticket,
              comments: [...(ticket.comments || []), newComment],
              updatedAt: new Date().toISOString(),
            }
          : ticket
      )
    );
  }, [currentUser]);

  // Create a subtask (ticketType = 'subtask') for a general task
  const createSubtask = useCallback((parentId: string, subtask: Omit<Ticket, "id" | "createdAt" | "updatedAt" | "parentId">) => {
    const parentTicket = tickets.find(t => t.id === parentId);
    
    if (!parentTicket || parentTicket.ticketType !== 'general') {
      throw new Error("Parent ticket must be a general task");
    }

    // Create the new subtask
    const newId = generateTicketId();
    const newSubtask: Ticket = {
      ...subtask,
      id: newId,
      ticketType: 'subtask',
      parentId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      children: [],
    };

    // Add the subtask to the tickets array
    setTickets(prevTickets => [...prevTickets, newSubtask]);

    // Update the parent ticket's children array
    updateTicket(parentId, {
      children: [...(parentTicket.children || []), newId]
    });

    return newId;
  }, [tickets, updateTicket]);

  // Create a task (ticketType = 'task') for a subtask
  const createChildTask = useCallback((parentId: string, task: Omit<Ticket, "id" | "createdAt" | "updatedAt" | "parentId">) => {
    const parentTicket = tickets.find(t => t.id === parentId);
    
    if (!parentTicket || parentTicket.ticketType !== 'subtask') {
      throw new Error("Parent ticket must be a subtask");
    }

    // Create the new task
    const newId = generateTicketId();
    const newTask: Ticket = {
      ...task,
      id: newId,
      ticketType: 'task',
      parentId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Add the task to the tickets array
    setTickets(prevTickets => [...prevTickets, newTask]);

    // Update the parent subtask's children array
    updateTicket(parentId, {
      children: [...(parentTicket.children || []), newId]
    });

    return newId;
  }, [tickets, updateTicket]);

  // Get all child tickets for a given parent
  const getChildTickets = useCallback((parentId: string) => {
    return tickets.filter(ticket => ticket.parentId === parentId);
  }, [tickets]);

  // Get all general tasks (top level)
  const getGeneralTasks = useCallback(() => {
    return tickets.filter(ticket => ticket.ticketType === 'general');
  }, [tickets]);

  // Get a ticket by ID
  const getTicketById = useCallback((id: string) => {
    return tickets.find(ticket => ticket.id === id);
  }, [tickets]);

  // Get the full path of a ticket (general -> subtask -> task)
  const getTicketPath = useCallback((ticketId: string) => {
    const path: Ticket[] = [];
    let currentTicket = tickets.find(t => t.id === ticketId);
    
    if (!currentTicket) return path;
    
    path.unshift(currentTicket);
    
    while (currentTicket?.parentId) {
      const parentTicket = tickets.find(t => t.id === currentTicket?.parentId);
      if (parentTicket) {
        path.unshift(parentTicket);
        currentTicket = parentTicket;
      } else {
        break;
      }
    }
    
    return path;
  }, [tickets]);

  return (
    <TicketContext.Provider
      value={{
        tickets,
        users,
        currentUser,
        createTicket,
        updateTicket,
        deleteTicket,
        assignTicket,
        addComment,
        setCurrentUser,
        createSubtask,
        createChildTask,
        getChildTickets,
        getGeneralTasks,
        getTicketById,
        getTicketPath,
      }}
    >
      {children}
    </TicketContext.Provider>
  );
};

export const useTicketContext = () => {
  const context = useContext(TicketContext);
  if (context === undefined) {
    throw new Error("useTicketContext must be used within a TicketProvider");
  }
  return context;
};