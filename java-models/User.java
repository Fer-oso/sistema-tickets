import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.EnumType;
import javax.persistence.Enumerated;
import javax.persistence.Id;
import javax.persistence.OneToMany;
import javax.persistence.Table;
import javax.validation.constraints.Email;
import javax.validation.constraints.NotBlank;

import com.fasterxml.jackson.annotation.JsonIgnore;

/**
 * User entity representing system users with their roles and relationships.
 * Users can create tickets, be assigned tickets, and make comments.
 */
@Entity // Marks this class as a JPA entity
@Table(name = "users") // Maps to the "users" database table
public class User {
    /**
     * Unique identifier for the user.
     */
    @Id // Marks this field as the primary key
    private String id;
    
    /**
     * User's full name.
     */
    @NotBlank(message = "Name cannot be empty") // Validation to ensure name is provided
    private String name;
    
    /**
     * User's email address used for authentication and notifications.
     */
    @NotBlank(message = "Email cannot be empty") // Validation to ensure email is provided
    @Email(message = "Email should be valid") // Validation to ensure email format is correct
    @Column(unique = true) // Ensures email uniqueness in the database
    private String email;
    
    /**
     * User's role in the system which determines permissions.
     */
    @Enumerated(EnumType.STRING) // Store enum as a string in the database
    private Role role;
    
    /**
     * URL or path to user's profile picture.
     */
    private String avatar;
    
    /**
     * Tickets created by this user.
     */
    @OneToMany(mappedBy = "createdBy") // One user can create many tickets
    @JsonIgnore // Prevents circular references in JSON serialization
    private List<Ticket> createdTickets = new ArrayList<>();
    
    /**
     * Tickets assigned to this user for resolution.
     */
    @OneToMany(mappedBy = "assignedTo") // One user can be assigned many tickets
    @JsonIgnore // Prevents circular references in JSON serialization
    private List<Ticket> assignedTickets = new ArrayList<>();
    
    /**
     * Comments made by this user on tickets.
     */
    @OneToMany(mappedBy = "user") // One user can make many comments
    @JsonIgnore // Prevents circular references in JSON serialization
    private List<Comment> comments = new ArrayList<>();
    
    /**
     * Enum representing possible user roles in the system.
     * Each role has different permissions and responsibilities.
     */
    public enum Role {
        /**
         * Administrator with full system access.
         */
        ADMIN("admin"), 
        
        /**
         * Team or project leader with management permissions.
         */
        LEADER("leader"), 
        
        /**
         * Regular support agent who handles tickets.
         */
        AGENT("agent");
        
        private final String value;
        
        /**
         * Constructor for Role enum.
         *
         * @param value String representation of the role
         */
        Role(String value) {
            this.value = value;
        }
        
        /**
         * Gets the string representation of the role.
         *
         * @return String value of the role
         */
        public String getValue() {
            return value;
        }
        
        /**
         * Converts a string value to the corresponding Role enum.
         *
         * @param value String representation of the role
         * @return Role enum corresponding to the string value
         * @throws IllegalArgumentException if no matching role is found
         */
        public static Role fromValue(String value) {
            for (Role role : values()) {
                if (role.value.equals(value)) {
                    return role;
                }
            }
            throw new IllegalArgumentException("Invalid role value: " + value);
        }
    }
    
    // Constructors
    public User() {
    }
    
    public User(String id, String name, String email, Role role) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.role = role;
    }
    
    public User(String id, String name, String email, Role role, String avatar) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.role = role;
        this.avatar = avatar;
    }
    
    // Getters and Setters
    public String getId() {
        return id;
    }
    
    public void setId(String id) {
        this.id = id;
    }
    
    public String getName() {
        return name;
    }
    
    public void setName(String name) {
        this.name = name;
    }
    
    public String getEmail() {
        return email;
    }
    
    public void setEmail(String email) {
        this.email = email;
    }
    
    public Role getRole() {
        return role;
    }
    
    public void setRole(Role role) {
        this.role = role;
    }
    
    public String getAvatar() {
        return avatar;
    }
    
    public void setAvatar(String avatar) {
        this.avatar = avatar;
    }
    
    // Equals and HashCode
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        User user = (User) o;
        return Objects.equals(id, user.id);
    }
    
    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
    
    // ToString
    @Override
    public String toString() {
        return "User{" +
                "id='" + id + '\'' +
                ", name='" + name + '\'' +
                ", email='" + email + '\'' +
                ", role=" + role +
                ", avatar='" + avatar + '\'' +
                '}';
    }
}