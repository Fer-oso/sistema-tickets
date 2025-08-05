import java.time.LocalDateTime;
import java.util.Objects;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.Table;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;

import org.hibernate.annotations.CreationTimestamp;

/**
 * Comment entity representing user comments on tickets.
 * Comments provide a record of communication and updates related to tickets.
 */
@Entity // Marks this class as a JPA entity
@Table(name = "comments") // Maps to the "comments" database table
public class Comment {
    /**
     * Unique identifier for the comment.
     */
    @Id // Marks this field as the primary key
    private String id;
    
    /**
     * The actual comment text content.
     */
    @NotBlank(message = "Content cannot be empty") // Validation to ensure content is provided
    @Column(columnDefinition = "TEXT") // Stores as TEXT data type for longer content
    private String content;
    
    /**
     * Timestamp when the comment was created.
     */
    @CreationTimestamp // Automatically sets timestamp on creation
    @Column(name = "created_at", updatable = false) // Cannot be updated after creation
    private LocalDateTime createdAt;
    
    /**
     * User who created this comment.
     */
    @ManyToOne // Many comments can be created by one user
    @JoinColumn(name = "user_id", nullable = false) // Foreign key column, cannot be null
    @NotNull(message = "User cannot be null") // Validation to ensure user is provided
    private User user;
    
    /**
     * Ticket that this comment belongs to.
     */
    @ManyToOne // Many comments can belong to one ticket
    @JoinColumn(name = "ticket_id", nullable = false) // Foreign key column, cannot be null
    @NotNull(message = "Ticket cannot be null") // Validation to ensure ticket is provided
    private Ticket ticket;
    
    // Constructors
    public Comment() {
    }
    
    public Comment(String id, String content, LocalDateTime createdAt, User user, Ticket ticket) {
        this.id = id;
        this.content = content;
        this.createdAt = createdAt;
        this.user = user;
        this.ticket = ticket;
    }
    
    // Getters and Setters
    public String getId() {
        return id;
    }
    
    public void setId(String id) {
        this.id = id;
    }
    
    public String getContent() {
        return content;
    }
    
    public void setContent(String content) {
        this.content = content;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    
    public User getUser() {
        return user;
    }
    
    public void setUser(User user) {
        this.user = user;
    }
    
    public Ticket getTicket() {
        return ticket;
    }
    
    public void setTicket(Ticket ticket) {
        this.ticket = ticket;
    }
    
    // Equals and HashCode
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        Comment comment = (Comment) o;
        return Objects.equals(id, comment.id);
    }
    
    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
    
    // ToString
    @Override
    public String toString() {
        return "Comment{" +
                "id='" + id + '\'' +
                ", content='" + content + '\'' +
                ", createdAt=" + createdAt +
                ", user=" + (user != null ? user.getName() : "null") +
                ", ticket=" + (ticket != null ? ticket.getId() : "null") +
                '}';
    }
}