package com.ticketsystem.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.ticketsystem.model.Comment;
import com.ticketsystem.model.Ticket;
import com.ticketsystem.model.User;

/**
 * Repository interface for Comment entity.
 * Provides methods to query and manage comments in the database.
 */
@Repository // Marks this interface as a Spring Repository
public interface CommentRepository extends JpaRepository<Comment, String> {
    
    /**
     * Finds all comments associated with a specific ticket.
     * 
     * @param ticket Ticket to find comments for
     * @return List of comments on the specified ticket
     */
    List<Comment> findByTicket(Ticket ticket);
    
    /**
     * Finds all comments made by a specific user.
     * 
     * @param user User who created the comments
     * @return List of comments made by the user
     */
    List<Comment> findByUser(User user);
    
    /**
     * Finds all comments for a ticket, ordered by creation date (newest first).
     * Used to display comments in chronological order.
     * 
     * @param ticket Ticket to find comments for
     * @return List of comments ordered by creation date descending
     */
    List<Comment> findByTicketOrderByCreatedAtDesc(Ticket ticket);
}