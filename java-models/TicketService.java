import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

public class TicketService {
    private List<Ticket> tickets;
    private List<User> users;
    
    public TicketService() {
        this.tickets = new ArrayList<>();
        this.users = new ArrayList<>();
    }
    
    public TicketService(List<Ticket> tickets, List<User> users) {
        this.tickets = tickets;
        this.users = users;
    }
    
    // Ticket CRUD operations
    public List<Ticket> getAllTickets() {
        return new ArrayList<>(tickets);
    }
    
    public Optional<Ticket> getTicketById(String id) {
        return tickets.stream()
                .filter(ticket -> ticket.getId().equals(id))
                .findFirst();
    }
    
    public List<Ticket> getTicketsByStatus(Ticket.TicketStatus status) {
        return tickets.stream()
                .filter(ticket -> ticket.getStatus() == status)
                .collect(Collectors.toList());
    }
    
    public List<Ticket> getTicketsByPriority(Ticket.TicketPriority priority) {
        return tickets.stream()
                .filter(ticket -> ticket.getPriority() == priority)
                .collect(Collectors.toList());
    }
    
    public List<Ticket> getTicketsByType(Ticket.TicketType type) {
        return tickets.stream()
                .filter(ticket -> ticket.getTicketType() == type)
                .collect(Collectors.toList());
    }
    
    public List<Ticket> getChildTickets(String parentId) {
        return tickets.stream()
                .filter(ticket -> parentId.equals(ticket.getParentId()))
                .collect(Collectors.toList());
    }
    
    public List<Ticket> getRootTickets() {
        return tickets.stream()
                .filter(ticket -> ticket.getParentId() == null || ticket.getParentId().isEmpty())
                .collect(Collectors.toList());
    }
    
    public Ticket createTicket(Ticket ticket) {
        if (ticket.getId() == null || ticket.getId().isEmpty()) {
            ticket.setId(UUID.randomUUID().toString());
        }
        
        LocalDateTime now = LocalDateTime.now();
        if (ticket.getCreatedAt() == null) {
            ticket.setCreatedAt(now);
        }
        ticket.setUpdatedAt(now);
        
        // If this is a child ticket, update parent's children list
        if (ticket.getParentId() != null && !ticket.getParentId().isEmpty()) {
            getTicketById(ticket.getParentId()).ifPresent(parent -> {
                parent.addChild(ticket.getId());
                updateTicket(parent);
            });
        }
        
        tickets.add(ticket);
        return ticket;
    }
    
    public boolean updateTicket(Ticket updatedTicket) {
        for (int i = 0; i < tickets.size(); i++) {
            if (tickets.get(i).getId().equals(updatedTicket.getId())) {
                updatedTicket.setUpdatedAt(LocalDateTime.now());
                tickets.set(i, updatedTicket);
                return true;
            }
        }
        return false;
    }
    
    public boolean deleteTicket(String id) {
        Optional<Ticket> ticketOpt = getTicketById(id);
        if (!ticketOpt.isPresent()) {
            return false;
        }
        
        Ticket ticket = ticketOpt.get();
        
        // If this is a child ticket, update parent's children list
        if (ticket.getParentId() != null && !ticket.getParentId().isEmpty()) {
            getTicketById(ticket.getParentId()).ifPresent(parent -> {
                parent.getChildren().remove(id);
                updateTicket(parent);
            });
        }
        
        // Delete all child tickets
        if (ticket.getChildren() != null && !ticket.getChildren().isEmpty()) {
            List<String> childIds = new ArrayList<>(ticket.getChildren());
            for (String childId : childIds) {
                deleteTicket(childId);
            }
        }
        
        return tickets.removeIf(t -> t.getId().equals(id));
    }
    
    // Comment operations
    public Comment addComment(String ticketId, Comment comment) {
        Optional<Ticket> ticketOpt = getTicketById(ticketId);
        if (!ticketOpt.isPresent()) {
            return null;
        }
        
        Ticket ticket = ticketOpt.get();
        
        if (comment.getId() == null || comment.getId().isEmpty()) {
            comment.setId(UUID.randomUUID().toString());
        }
        
        if (comment.getCreatedAt() == null) {
            comment.setCreatedAt(LocalDateTime.now());
        }
        
        ticket.addComment(comment);
        ticket.setUpdatedAt(LocalDateTime.now());
        updateTicket(ticket);
        
        return comment;
    }
    
    // User operations
    public List<User> getAllUsers() {
        return new ArrayList<>(users);
    }
    
    public Optional<User> getUserById(String id) {
        return users.stream()
                .filter(user -> user.getId().equals(id))
                .findFirst();
    }
    
    public User createUser(User user) {
        if (user.getId() == null || user.getId().isEmpty()) {
            user.setId(UUID.randomUUID().toString());
        }
        users.add(user);
        return user;
    }
    
    public boolean updateUser(User updatedUser) {
        for (int i = 0; i < users.size(); i++) {
            if (users.get(i).getId().equals(updatedUser.getId())) {
                users.set(i, updatedUser);
                return true;
            }
        }
        return false;
    }
    
    public boolean deleteUser(String id) {
        return users.removeIf(user -> user.getId().equals(id));
    }
    
    // Assignment operations
    public boolean assignTicket(String ticketId, String userId) {
        Optional<Ticket> ticketOpt = getTicketById(ticketId);
        Optional<User> userOpt = getUserById(userId);
        
        if (!ticketOpt.isPresent() || !userOpt.isPresent()) {
            return false;
        }
        
        Ticket ticket = ticketOpt.get();
        ticket.setAssignedTo(userOpt.get());
        ticket.setUpdatedAt(LocalDateTime.now());
        
        return updateTicket(ticket);
    }
    
    public boolean unassignTicket(String ticketId) {
        Optional<Ticket> ticketOpt = getTicketById(ticketId);
        
        if (!ticketOpt.isPresent()) {
            return false;
        }
        
        Ticket ticket = ticketOpt.get();
        ticket.setAssignedTo(null);
        ticket.setUpdatedAt(LocalDateTime.now());
        
        return updateTicket(ticket);
    }
    
    // Status update operations
    public boolean updateTicketStatus(String ticketId, Ticket.TicketStatus status) {
        Optional<Ticket> ticketOpt = getTicketById(ticketId);
        
        if (!ticketOpt.isPresent()) {
            return false;
        }
        
        Ticket ticket = ticketOpt.get();
        ticket.setStatus(status);
        ticket.setUpdatedAt(LocalDateTime.now());
        
        return updateTicket(ticket);
    }
}