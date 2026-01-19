// src/main/java/com/skillforge/repository/UserRepository.java

package com.skillforge.skillforge_backend.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.skillforge.skillforge_backend.models.User;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    // Find a user by their username for login/verification
    Optional<User> findByUsername(String username);

    // Check if a username already exists during registration
    Boolean existsByUsername(String username);

    // Check if an email already exists during registration
    Boolean existsByEmail(String email);
}