package com.ticketsystem.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ticketsystem.model.Comment;
import com.ticketsystem.model.Ticket;
import com.ticketsystem.model.Ticket.TicketStatus;
import com.ticketsystem.model.Ticket.TicketType;
import com.ticketsystem.model.User;
import com.ticketsystem.repository.CommentRepository;
import com.ticketsystem.repository.TicketRepository;
import com.ticketsystem.repository.UserRepository;

/**
 * Service class that contains business logic for ticket management.
 * Handles CRUD operations and more complex business processes.
 */
@Service // Marks this class as a Spring Service
public class TicketService {
    
    /**
     * Repository for ticket data access operations.
     */
    @Autowired // Automatically injects the repository bean
    private TicketRepository ticketRepository;
    
    /**
     * Repository for user data access operations.
     */
    @Autowired // Automatically injects the repository bean
    private UserRepository userRepository;
    
    /**
     * Repository for comment data access operations.
     */
    @Autowired // Automatically injects the repository bean
    private CommentRepository commentRepository;

    /**
     * Retrieves all tickets in the system.
     * 
     * @return List of all tickets
     */
    public List<Ticket> getAllTickets() {
        return ticketRepository.findAll();
    }
    
    /**
     * Finds a ticket by its unique identifier.
     * 
     * @param id Ticket ID
     * @return Optional containing the ticket if found, empty otherwise
     */
    public Optional<Ticket> getTicketById(String id) {
        return ticketRepository.findById(id);
    }
    
    /**
     * Finds tickets with a specific status.
     * 
     * @param status Status to filter by
     * @return List of tickets with the specified status
     */
    public List<Ticket> getTicketsByStatus(TicketStatus status) {
        return ticketRepository.findByStatus(status);
    }
    
    /**
     * Finds all parent/root tickets (tickets without a parent).
     * 
     * @return List of parent tickets
     */
    public List<Ticket> getRootTickets() {
        return ticketRepository.findByParentIdIsNull();
    }
    
    /**
     * Finds all child tickets for a specific parent.
     * 
     * @param parentId ID of the parent ticket
     * @return List of child tickets
     */
    public List<Ticket> getChildTickets(String parentId) {
        return ticketRepository.findByParentId(parentId);
    }
    
    /**
     * Searches for tickets containing the search term in title or description.
     * 
     * @param searchTerm Term to search for
     * @return List of tickets matching the search criteria
     */
    public List<Ticket> searchTickets(String searchTerm) {
        return ticketRepository.searchTickets(searchTerm);
    }
    
    /**
     * Creates a new ticket in the system.
     * Generates a UUID if no ID is provided and validates parent ticket existence.
     * 
     * @param ticket Ticket to create
     * @return Created ticket with ID and timestamps
     * @throws RuntimeException if parent ticket doesn't exist
     */
    @Transactional // Ensures database consistency with automatic rollback on failure
    public Ticket createTicket(Ticket ticket) {
        if (ticket.getId() == null || ticket.getId().isEmpty()) {
            ticket.setId(UUID.randomUUID().toString());
        }
        
        // If this is a child ticket, verify parent exists
        if (ticket.getParentId() != null && !ticket.getParentId().isEmpty()) {
            Optional<Ticket> parentTicket = ticketRepository.findById(ticket.getParentId());
            if (!parentTicket.isPresent()) {
                throw new RuntimeException("Parent ticket not found");
            }
        }
        
        return ticketRepository.save(ticket);
    }
    
    /**
     * Updates an existing ticket with new details.
     * Prevents changing certain immutable properties like type and parent.
     * 
     * @param id ID of the ticket to update
     * @param ticketDetails Updated ticket details
     * @return Updated ticket
     * @throws RuntimeException if ticket doesn't exist
     */
    @Transactional // Ensures database consistency with automatic rollback on failure
    public Ticket updateTicket(String id, Ticket ticketDetails) {
        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ticket not found with id: " + id));
        
        ticket.setTitle(ticketDetails.getTitle());
        ticket.setDescription(ticketDetails.getDescription());
        ticket.setStatus(ticketDetails.getStatus());
        ticket.setPriority(ticketDetails.getPriority());
        
        // Don't allow changing the ticket type after creation
        // Don't allow changing the parent after creation
        
        if (ticketDetails.getAssignedTo() != null) {
            Optional<User> assignedToUser = userRepository.findById(ticketDetails.getAssignedTo().getId());
            assignedToUser.ifPresent(ticket::setAssignedTo);
        } else {
            ticket.setAssignedTo(null);
        }
        
        return ticketRepository.save(ticket);
    }
    
    /**
     * Deletes a ticket and all its children if it's a parent ticket.
     * 
     * @param id ID of the ticket to delete
     * @throws RuntimeException if ticket doesn't exist
     */
    @Transactional // Ensures database consistency with automatic rollback on failure
    public void deleteTicket(String id) {
        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ticket not found with id: " + id));
        
        // Delete child tickets first if this is a parent ticket
        if (ticket.getTicketType() == TicketType.GENERAL) {
            List<Ticket> childTickets = ticketRepository.findByParentId(id);
            ticketRepository.deleteAll(childTickets);
        }
        
        ticketRepository.deleteById(id);
    }
    
    /**
     * Adds a new comment to a ticket.
     * 
     * @param ticketId ID of the ticket to add the comment to
     * @param comment Comment to add
     * @return Saved comment with ID and timestamps
     * @throws RuntimeException if ticket doesn't exist
     */
    @Transactional // Ensures database consistency with automatic rollback on failure
    public Comment addComment(String ticketId, Comment comment) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket not found with id: " + ticketId));
        
        if (comment.getId() == null || comment.getId().isEmpty()) {
            comment.setId(UUID.randomUUID().toString());
        }
        
        comment.setTicket(ticket);
        return commentRepository.save(comment);
    }
    
    /**
     * Retrieves all comments for a specific ticket ordered by creation date.
     * 
     * @param ticketId ID of the ticket to get comments for
     * @return List of comments ordered by creation date (newest first)
     * @throws RuntimeException if ticket doesn't exist
     */
    public List<Comment> getCommentsForTicket(String ticketId) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket not found with id: " + ticketId));
        
        return commentRepository.findByTicketOrderByCreatedAtDesc(ticket);
    }
    
    /**
     * Updates the status of a ticket.
     * 
     * @param id ID of the ticket to update
     * @param status New status for the ticket
     * @return Updated ticket
     * @throws RuntimeException if ticket doesn't exist
     */
    @Transactional // Ensures database consistency with automatic rollback on failure
    public Ticket updateTicketStatus(String id, TicketStatus status) {
        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ticket not found with id: " + id));
        
        ticket.setStatus(status);
        return ticketRepository.save(ticket);
    }
    
    /**
     * Assigns a ticket to a specific user.
     * 
     * @param ticketId ID of the ticket to assign
     * @param userId ID of the user to assign to
     * @return Updated ticket with assignment
     * @throws RuntimeException if ticket or user doesn't exist
     */
    @Transactional // Ensures database consistency with automatic rollback on failure
    public Ticket assignTicket(String ticketId, String userId) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket not found with id: " + ticketId));
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        
        ticket.setAssignedTo(user);
        return ticketRepository.save(ticket);
    }
    
    /**
     * Unassigns a ticket from any user.
     * 
     * @param ticketId ID of the ticket to unassign
     * @return Updated ticket with no assignment
     * @throws RuntimeException if ticket doesn't exist
     */
    @Transactional // Ensures database consistency with automatic rollback on failure
    public Ticket unassignTicket(String ticketId) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket not found with id: " + ticketId));
        
        ticket.setAssignedTo(null);
        return ticketRepository.save(ticket);
    }
    
    /**
     * Calculates the completion percentage of a parent ticket based on its children.
     * 
     * @param parentId ID of the parent ticket
     * @return Percentage of completed child tickets (0-100)
     */
    public int calculateCompletionPercentage(String parentId) {
        long completedTasks = ticketRepository.countCompletedChildTickets(parentId);
        long totalTasks = ticketRepository.countTotalChildTickets(parentId);
        
        if (totalTasks == 0) {
            return 0;
        }
        
        return (int) ((completedTasks * 100) / totalTasks);
    }
}