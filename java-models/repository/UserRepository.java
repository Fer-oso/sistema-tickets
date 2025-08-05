package com.ticketsystem.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.ticketsystem.model.User;
import com.ticketsystem.model.User.Role;

/**
 * Repository interface for User entity.
 * Provides methods to interact with user data in the database.
 */
@Repository // Marks this interface as a Spring Repository
public interface UserRepository extends JpaRepository<User, String> {
    
    /**
     * Finds a user by their email address.
     * 
     * @param email User's email address
     * @return Optional containing the user if found, empty otherwise
     */
    Optional<User> findByEmail(String email);
    
    /**
     * Finds all users with a specific role.
     * 
     * @param role Role to filter by
     * @return List of users with the specified role
     */
    List<User> findByRole(Role role);
    
    /**
     * Checks if a user exists with the given email address.
     * Useful for validation during user registration.
     * 
     * @param email Email address to check
     * @return true if a user with this email exists, false otherwise
     */
    boolean existsByEmail(String email);
}