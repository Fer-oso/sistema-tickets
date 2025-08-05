package com.ticketsystem.controller;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import javax.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.ticketsystem.model.Comment;
import com.ticketsystem.model.Ticket;
import com.ticketsystem.model.Ticket.TicketStatus;
import com.ticketsystem.service.TicketService;

/**
 * REST Controller that exposes ticket management endpoints.
 * Handles HTTP requests related to tickets and delegates to the service layer.
 */
@RestController // Marks this class as a REST controller
@RequestMapping("/api/tickets") // Base URL path for all endpoints in this controller
public class TicketController {
    
    /**
     * Service containing business logic for ticket operations.
     */
    @Autowired // Automatically injects the service bean
    private TicketService ticketService;
    
    /**
     * Retrieves tickets based on various filter criteria.
     * Can filter by status, get only root tickets, or search by terms.
     * 
     * @param status Optional status filter
     * @param rootOnly Optional flag to get only root tickets
     * @param search Optional search term
     * @return ResponseEntity containing a list of matching tickets
     */
    @GetMapping // Maps to GET /api/tickets
    public ResponseEntity<List<Ticket>> getAllTickets(
            @RequestParam(required = false) TicketStatus status,
            @RequestParam(required = false) Boolean rootOnly,
            @RequestParam(required = false) String search) {
        
        List<Ticket> tickets;
        
        if (search != null && !search.isEmpty()) {
            tickets = ticketService.searchTickets(search);
        } else if (status != null) {
            tickets = ticketService.getTicketsByStatus(status);
        } else if (rootOnly != null && rootOnly) {
            tickets = ticketService.getRootTickets();
        } else {
            tickets = ticketService.getAllTickets();
        }
        
        return ResponseEntity.ok(tickets);
    }
    
    /**
     * Retrieves a specific ticket by its ID.
     * 
     * @param id Ticket ID
     * @return ResponseEntity containing the ticket if found, 404 otherwise
     */
    @GetMapping("/{id}") // Maps to GET /api/tickets/{id}
    public ResponseEntity<Ticket> getTicketById(@PathVariable String id) {
        return ticketService.getTicketById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Retrieves all child tickets for a parent ticket.
     * 
     * @param id Parent ticket ID
     * @return ResponseEntity containing a list of child tickets
     */
    @GetMapping("/{id}/children") // Maps to GET /api/tickets/{id}/children
    public ResponseEntity<List<Ticket>> getChildTickets(@PathVariable String id) {
        List<Ticket> childTickets = ticketService.getChildTickets(id);
        return ResponseEntity.ok(childTickets);
    }
    
    /**
     * Retrieves all comments for a ticket.
     * 
     * @param id Ticket ID
     * @return ResponseEntity containing a list of comments
     */
    @GetMapping("/{id}/comments") // Maps to GET /api/tickets/{id}/comments
    public ResponseEntity<List<Comment>> getTicketComments(@PathVariable String id) {
        List<Comment> comments = ticketService.getCommentsForTicket(id);
        return ResponseEntity.ok(comments);
    }
    
    /**
     * Calculates and returns the completion percentage for a parent ticket.
     * 
     * @param id Parent ticket ID
     * @return ResponseEntity containing the completion percentage
     */
    @GetMapping("/{id}/completion") // Maps to GET /api/tickets/{id}/completion
    public ResponseEntity<Map<String, Integer>> getCompletionPercentage(@PathVariable String id) {
        int percentage = ticketService.calculateCompletionPercentage(id);
        return ResponseEntity.ok(Map.of("percentage", percentage));
    }
    
    /**
     * Creates a new ticket.
     * 
     * @param ticket Ticket to create (validated by @Valid annotation)
     * @return ResponseEntity containing the created ticket with 201 Created status
     */
    @PostMapping // Maps to POST /api/tickets
    public ResponseEntity<Ticket> createTicket(@Valid @RequestBody Ticket ticket) {
        Ticket createdTicket = ticketService.createTicket(ticket);
        return new ResponseEntity<>(createdTicket, HttpStatus.CREATED);
    }
    
    /**
     * Updates an existing ticket.
     * 
     * @param id ID of the ticket to update
     * @param ticketDetails Updated ticket details (validated by @Valid annotation)
     * @return ResponseEntity containing the updated ticket
     */
    @PutMapping("/{id}") // Maps to PUT /api/tickets/{id}
    public ResponseEntity<Ticket> updateTicket(
            @PathVariable String id, 
            @Valid @RequestBody Ticket ticketDetails) {
        
        Ticket updatedTicket = ticketService.updateTicket(id, ticketDetails);
        return ResponseEntity.ok(updatedTicket);
    }
    
    /**
     * Updates the status of a ticket.
     * 
     * @param id ID of the ticket to update
     * @param statusUpdate Map containing the new status value
     * @return ResponseEntity containing the updated ticket or 400 Bad Request
     */
    @PutMapping("/{id}/status") // Maps to PUT /api/tickets/{id}/status
    public ResponseEntity<Ticket> updateTicketStatus(
            @PathVariable String id,
            @RequestBody Map<String, String> statusUpdate) {
        
        String statusStr = statusUpdate.get("status");
        if (statusStr == null) {
            return ResponseEntity.badRequest().build();
        }
        
        try {
            TicketStatus status = TicketStatus.valueOf(statusStr.toUpperCase());
            Ticket updatedTicket = ticketService.updateTicketStatus(id, status);
            return ResponseEntity.ok(updatedTicket);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    /**
     * Assigns a ticket to a user.
     * 
     * @param id ID of the ticket to assign
     * @param assignRequest Map containing the user ID
     * @return ResponseEntity containing the updated ticket or 400 Bad Request
     */
    @PutMapping("/{id}/assign") // Maps to PUT /api/tickets/{id}/assign
    public ResponseEntity<Ticket> assignTicket(
            @PathVariable String id,
            @RequestBody Map<String, String> assignRequest) {
        
        String userId = assignRequest.get("userId");
        if (userId == null) {
            return ResponseEntity.badRequest().build();
        }
        
        Ticket updatedTicket = ticketService.assignTicket(id, userId);
        return ResponseEntity.ok(updatedTicket);
    }
    
    /**
     * Unassigns a ticket from any user.
     * 
     * @param id ID of the ticket to unassign
     * @return ResponseEntity containing the updated ticket
     */
    @PutMapping("/{id}/unassign") // Maps to PUT /api/tickets/{id}/unassign
    public ResponseEntity<Ticket> unassignTicket(@PathVariable String id) {
        Ticket updatedTicket = ticketService.unassignTicket(id);
        return ResponseEntity.ok(updatedTicket);
    }
    
    /**
     * Adds a comment to a ticket.
     * 
     * @param id ID of the ticket to add comment to
     * @param comment Comment to add (validated by @Valid annotation)
     * @return ResponseEntity containing the created comment with 201 Created status
     */
    @PostMapping("/{id}/comments") // Maps to POST /api/tickets/{id}/comments
    public ResponseEntity<Comment> addComment(
            @PathVariable String id,
            @Valid @RequestBody Comment comment) {
        
        Comment addedComment = ticketService.addComment(id, comment);
        return new ResponseEntity<>(addedComment, HttpStatus.CREATED);
    }
    
    /**
     * Deletes a ticket and its children.
     * 
     * @param id ID of the ticket to delete
     * @return ResponseEntity with 204 No Content status
     */
    @DeleteMapping("/{id}") // Maps to DELETE /api/tickets/{id}
    public ResponseEntity<Void> deleteTicket(@PathVariable String id) {
        ticketService.deleteTicket(id);
        return ResponseEntity.noContent().build();
    }
}