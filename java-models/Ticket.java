import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

import javax.persistence.CascadeType;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.EnumType;
import javax.persistence.Enumerated;
import javax.persistence.FetchType;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.OneToMany;
import javax.persistence.PrePersist;
import javax.persistence.PreUpdate;
import javax.persistence.Table;
import javax.persistence.Transient;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

/**
 * Ticket entity representing support tickets in the system.
 * Tickets can have hierarchical relationships (parent-child) and track status changes.
 */
@Entity // Marks this class as a JPA entity
@Table(name = "tickets") // Maps to the "tickets" database table
public class Ticket {
    /**
     * Unique identifier for the ticket.
     */
    @Id // Marks this field as the primary key
    private String id;
    
    /**
     * Brief title describing the ticket.
     */
    @NotBlank(message = "Title cannot be empty") // Validation to ensure title is provided
    private String title;
    
    /**
     * Detailed description of the ticket issue or task.
     */
    @Column(columnDefinition = "TEXT") // Stores as TEXT data type for longer content
    private String description;
    
    /**
     * Current status of the ticket (open, in-progress, resolved, closed).
     */
    @Enumerated(EnumType.STRING) // Store enum as a string in the database
    @NotNull(message = "Status cannot be empty") // Validation to ensure status is provided
    private TicketStatus status;
    
    /**
     * Priority level of the ticket.
     */
    @Enumerated(EnumType.STRING) // Store enum as a string in the database
    @NotNull(message = "Priority cannot be empty") // Validation to ensure priority is provided
    private TicketPriority priority;
    
    /**
     * Type of ticket (general, subtask, task).
     */
    @Enumerated(EnumType.STRING) // Store enum as a string in the database
    @NotNull(message = "Ticket type cannot be empty") // Validation to ensure type is provided
    @Column(name = "ticket_type") // Custom column name in database
    private TicketType ticketType;
    
    /**
     * Reference to parent ticket ID if this is a subtask.
     */
    @Column(name = "parent_id") // Custom column name in database
    private String parentId;
    
    /**
     * Timestamp when the ticket was created.
     */
    @CreationTimestamp // Automatically sets timestamp on creation
    @Column(name = "created_at", updatable = false) // Cannot be updated after creation
    private LocalDateTime createdAt;
    
    /**
     * Timestamp when the ticket was last updated.
     */
    @UpdateTimestamp // Automatically updates timestamp on each update
    @Column(name = "updated_at") // Custom column name in database
    private LocalDateTime updatedAt;
    
    /**
     * User who created this ticket.
     */
    @ManyToOne(fetch = FetchType.EAGER) // Many tickets can be created by one user, eager loading
    @JoinColumn(name = "created_by_id", nullable = false) // Foreign key column, cannot be null
    private User createdBy;
    
    /**
     * User assigned to handle this ticket.
     */
    @ManyToOne(fetch = FetchType.EAGER) // Many tickets can be assigned to one user, eager loading
    @JoinColumn(name = "assigned_to_id") // Foreign key column, can be null (unassigned)
    private User assignedTo;
    
    /**
     * Comments made on this ticket.
     */
    @OneToMany(mappedBy = "ticket", cascade = CascadeType.ALL, orphanRemoval = true) // One ticket can have many comments
    private List<Comment> comments = new ArrayList<>();
    
    /**
     * IDs of child tickets. Not stored in database.
     */
    @Transient // Not persisted to database
    private List<String> children = new ArrayList<>();
    
    /**
     * Collection of child ticket entities.
     */
    @OneToMany(mappedBy = "parentId", fetch = FetchType.LAZY) // One ticket can have many children, lazy loading
    private List<Ticket> childTickets = new ArrayList<>();
    
    /**
     * Enum representing possible ticket statuses in the system.
     */
    public enum TicketStatus {
        /**
         * Newly created ticket that has not been addressed yet.
         */
        OPEN("open"),
        
        /**
         * Ticket currently being worked on.
         */
        IN_PROGRESS("in-progress"),
        
        /**
         * Issue has been resolved but ticket is still open for verification.
         */
        RESOLVED("resolved"),
        
        /**
         * Ticket has been completed and closed.
         */
        CLOSED("closed");
        
        private final String value;
        
        /**
         * Constructor for TicketStatus enum.
         *
         * @param value String representation of the status
         */
        TicketStatus(String value) {
            this.value = value;
        }
        
        /**
         * Gets the string representation of the status.
         *
         * @return String value of the status
         */
        public String getValue() {
            return value;
        }
        
        /**
         * Converts a string value to the corresponding TicketStatus enum.
         *
         * @param value String representation of the status
         * @return TicketStatus enum corresponding to the string value
         * @throws IllegalArgumentException if no matching status is found
         */
        public static TicketStatus fromValue(String value) {
            for (TicketStatus status : values()) {
                if (status.value.equals(value)) {
                    return status;
                }
            }
            throw new IllegalArgumentException("Invalid status value: " + value);
        }
    }
    
    /**
     * Enum representing possible ticket priority levels.
     */
    public enum TicketPriority {
        /**
         * Low urgency, can be addressed when convenient.
         */
        LOW("low"),
        
        /**
         * Standard priority, should be addressed in regular order.
         */
        MEDIUM("medium"),
        
        /**
         * Higher urgency, should be prioritized over low and medium tickets.
         */
        HIGH("high"),
        
        /**
         * Highest urgency, requires immediate attention.
         */
        CRITICAL("critical");
        
        private final String value;
        
        /**
         * Constructor for TicketPriority enum.
         *
         * @param value String representation of the priority
         */
        TicketPriority(String value) {
            this.value = value;
        }
        
        /**
         * Gets the string representation of the priority.
         *
         * @return String value of the priority
         */
        public String getValue() {
            return value;
        }
        
        /**
         * Converts a string value to the corresponding TicketPriority enum.
         *
         * @param value String representation of the priority
         * @return TicketPriority enum corresponding to the string value
         * @throws IllegalArgumentException if no matching priority is found
         */
        public static TicketPriority fromValue(String value) {
            for (TicketPriority priority : values()) {
                if (priority.value.equals(value)) {
                    return priority;
                }
            }
            throw new IllegalArgumentException("Invalid priority value: " + value);
        }
    }
    
    /**
     * Enum representing possible ticket types in the system.
     */
    public enum TicketType {
        /**
         * Standard ticket type, can be a parent or standalone.
         */
        GENERAL("general"),
        
        /**
         * Subtask within a parent task, part of a larger task.
         */
        SUBTASK("subtask"),
        
        /**
         * Regular task type.
         */
        TASK("task");
        
        private final String value;
        
        /**
         * Constructor for TicketType enum.
         *
         * @param value String representation of the ticket type
         */
        TicketType(String value) {
            this.value = value;
        }
        
        /**
         * Gets the string representation of the ticket type.
         *
         * @return String value of the ticket type
         */
        public String getValue() {
            return value;
        }
        
        /**
         * Converts a string value to the corresponding TicketType enum.
         *
         * @param value String representation of the ticket type
         * @return TicketType enum corresponding to the string value
         * @throws IllegalArgumentException if no matching ticket type is found
         */
        public static TicketType fromValue(String value) {
            for (TicketType type : values()) {
                if (type.value.equals(value)) {
                    return type;
                }
            }
            throw new IllegalArgumentException("Invalid ticket type value: " + value);
        }
    }
    
    // Constructors
    public Ticket() {
        this.comments = new ArrayList<>();
        this.children = new ArrayList<>();
    }
    
    public Ticket(String id, String title, String description, TicketStatus status, 
                 TicketPriority priority, TicketType ticketType, LocalDateTime createdAt, 
                 LocalDateTime updatedAt, User createdBy) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.status = status;
        this.priority = priority;
        this.ticketType = ticketType;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.createdBy = createdBy;
        this.comments = new ArrayList<>();
        this.children = new ArrayList<>();
    }
    
    // Getters and Setters
    public String getId() {
        return id;
    }
    
    public void setId(String id) {
        this.id = id;
    }
    
    public String getTitle() {
        return title;
    }
    
    public void setTitle(String title) {
        this.title = title;
    }
    
    public String getDescription() {
        return description;
    }
    
    public void setDescription(String description) {
        this.description = description;
    }
    
    public TicketStatus getStatus() {
        return status;
    }
    
    public void setStatus(TicketStatus status) {
        this.status = status;
    }
    
    public TicketPriority getPriority() {
        return priority;
    }
    
    public void setPriority(TicketPriority priority) {
        this.priority = priority;
    }
    
    public TicketType getTicketType() {
        return ticketType;
    }
    
    public void setTicketType(TicketType ticketType) {
        this.ticketType = ticketType;
    }
    
    public String getParentId() {
        return parentId;
    }
    
    public void setParentId(String parentId) {
        this.parentId = parentId;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    
    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
    
    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
    
    public User getCreatedBy() {
        return createdBy;
    }
    
    public void setCreatedBy(User createdBy) {
        this.createdBy = createdBy;
    }
    
    public User getAssignedTo() {
        return assignedTo;
    }
    
    public void setAssignedTo(User assignedTo) {
        this.assignedTo = assignedTo;
    }
    
    public List<Comment> getComments() {
        return comments;
    }
    
    public void setComments(List<Comment> comments) {
        this.comments = comments;
    }
    
    public void addComment(Comment comment) {
        if (this.comments == null) {
            this.comments = new ArrayList<>();
        }
        this.comments.add(comment);
    }
    
    public List<String> getChildren() {
        return children;
    }
    
    public void setChildren(List<String> children) {
        this.children = children;
    }
    
    public void addChild(String childId) {
        if (this.children == null) {
            this.children = new ArrayList<>();
        }
        this.children.add(childId);
    }
    
    // Equals and HashCode
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        Ticket ticket = (Ticket) o;
        return Objects.equals(id, ticket.id);
    }
    
    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
    
    // ToString
    @Override
    public String toString() {
        return "Ticket{" +
                "id='" + id + '\'' +
                ", title='" + title + '\'' +
                ", description='" + description + '\'' +
                ", status=" + status +
                ", priority=" + priority +
                ", ticketType=" + ticketType +
                ", parentId='" + parentId + '\'' +
                ", createdAt=" + createdAt +
                ", updatedAt=" + updatedAt +
                ", createdBy=" + (createdBy != null ? createdBy.getName() : "null") +
                ", assignedTo=" + (assignedTo != null ? assignedTo.getName() : "null") +
                ", comments=" + (comments != null ? comments.size() : 0) +
                ", children=" + (children != null ? children.size() : 0) +
                '}';
    }
    
    /**
     * Helper methods
     */
    
    /**
     * Determines if this ticket is a parent task with children.
     * 
     * @return true if this is a general ticket with children, false otherwise
     */
    public boolean isParentTask() {
        return ticketType == TicketType.GENERAL && (children != null && !children.isEmpty());
    }
    
    /**
     * Determines if this ticket is a child/subtask of another ticket.
     * 
     * @return true if this ticket has a parent, false otherwise
     */
    public boolean isChildTask() {
        return parentId != null && !parentId.isEmpty();
    }
    
    /**
     * Calculates completion percentage based on the status of child tickets.
     * For non-parent tickets, returns 100% if resolved/closed, 0% otherwise.
     * For parent tickets, calculates percentage based on completed child tasks.
     * 
     * @param allTickets List of all tickets to find children in
     * @return Completion percentage from 0 to 100
     */
    public int getCompletionPercentage(List<Ticket> allTickets) {
        // For non-parent tickets or tickets without children, simple completion check
        if (ticketType != TicketType.GENERAL || children == null || children.isEmpty()) {
            return status == TicketStatus.RESOLVED || status == TicketStatus.CLOSED ? 100 : 0;
        }
        
        // For parent tickets, calculate based on child completion
        int completedTasks = 0;
        int totalChildTasks = children.size();
        
        // Count completed child tasks
        for (String childId : children) {
            for (Ticket ticket : allTickets) {
                if (ticket.getId().equals(childId) && 
                    (ticket.getStatus() == TicketStatus.RESOLVED || ticket.getStatus() == TicketStatus.CLOSED)) {
                    completedTasks++;
                    break;
                }
            }
        }
        
        // Calculate percentage, avoiding division by zero
        return totalChildTasks > 0 ? (completedTasks * 100) / totalChildTasks : 0;
    }
}