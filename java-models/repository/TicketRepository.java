package com.ticketsystem.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.ticketsystem.model.Ticket;
import com.ticketsystem.model.Ticket.TicketPriority;
import com.ticketsystem.model.Ticket.TicketStatus;
import com.ticketsystem.model.Ticket.TicketType;
import com.ticketsystem.model.User;

/**
 * Repository interface for Ticket entity.
 * Provides methods to query and manage tickets in the database.
 */
@Repository // Marks this interface as a Spring Repository
public interface TicketRepository extends JpaRepository<Ticket, String> {
    
    /**
     * Finds all tickets with a specific status.
     * 
     * @param status Status to filter by
     * @return List of tickets with the specified status
     */
    List<Ticket> findByStatus(TicketStatus status);
    
    /**
     * Finds all tickets with a specific priority.
     * 
     * @param priority Priority to filter by
     * @return List of tickets with the specified priority
     */
    List<Ticket> findByPriority(TicketPriority priority);
    
    /**
     * Finds all tickets of a specific type.
     * 
     * @param ticketType Type to filter by
     * @return List of tickets with the specified type
     */
    List<Ticket> findByTicketType(TicketType ticketType);
    
    /**
     * Finds all child tickets of a specific parent.
     * 
     * @param parentId ID of the parent ticket
     * @return List of child tickets
     */
    List<Ticket> findByParentId(String parentId);
    
    /**
     * Finds all root/parent tickets (tickets without a parent).
     * 
     * @return List of parent tickets
     */
    List<Ticket> findByParentIdIsNull();
    
    /**
     * Finds all tickets created by a specific user.
     * 
     * @param user User who created the tickets
     * @return List of tickets created by the user
     */
    List<Ticket> findByCreatedBy(User user);
    
    /**
     * Finds all tickets assigned to a specific user.
     * 
     * @param user User assigned to the tickets
     * @return List of tickets assigned to the user
     */
    List<Ticket> findByAssignedTo(User user);
    
    /**
     * Finds all unassigned tickets.
     * 
     * @return List of tickets not assigned to any user
     */
    List<Ticket> findByAssignedToIsNull();
    
    /**
     * Finds tickets with specific status and priority.
     * 
     * @param status Status to filter by
     * @param priority Priority to filter by
     * @return List of tickets matching both criteria
     */
    List<Ticket> findByStatusAndPriority(TicketStatus status, TicketPriority priority);
    
    /**
     * Finds tickets created within a specific date range.
     * Uses custom JPQL query.
     * 
     * @param startDate Beginning of the date range
     * @param endDate End of the date range
     * @return List of tickets created within the date range
     */
    @Query("SELECT t FROM Ticket t WHERE t.createdAt BETWEEN :startDate AND :endDate")
    List<Ticket> findTicketsBetweenDates(@Param("startDate") LocalDateTime startDate, 
                                        @Param("endDate") LocalDateTime endDate);
    
    /**
     * Searches for tickets containing the search term in title or description.
     * Uses custom JPQL query with case-insensitive search.
     * 
     * @param searchTerm Term to search for
     * @return List of tickets matching the search criteria
     */
    @Query("SELECT t FROM Ticket t WHERE LOWER(t.title) LIKE LOWER(CONCAT('%', :searchTerm, '%')) " +
           "OR LOWER(t.description) LIKE LOWER(CONCAT('%', :searchTerm, '%'))")
    List<Ticket> searchTickets(@Param("searchTerm") String searchTerm);
    
    /**
     * Counts completed child tickets for a specific parent.
     * Used for calculating completion percentage.
     * 
     * @param parentId ID of the parent ticket
     * @return Count of completed child tickets
     */
    @Query("SELECT COUNT(t) FROM Ticket t WHERE t.parentId = :parentId AND (t.status = 'RESOLVED' OR t.status = 'CLOSED')")
    long countCompletedChildTickets(@Param("parentId") String parentId);
    
    /**
     * Counts total child tickets for a specific parent.
     * Used for calculating completion percentage.
     * 
     * @param parentId ID of the parent ticket
     * @return Total count of child tickets
     */
    @Query("SELECT COUNT(t) FROM Ticket t WHERE t.parentId = :parentId")
    long countTotalChildTickets(@Param("parentId") String parentId);
}