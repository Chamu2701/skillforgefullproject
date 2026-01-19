// src/main/java/com/skillforge/repository/RoleRepository.java

package com.skillforge.skillforge_backend.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.skillforge.skillforge_backend.models.ERole;
import com.skillforge.skillforge_backend.models.Role;

@Repository
public interface RoleRepository extends JpaRepository<Role, Integer> {
    // Custom method to find a Role entity by its name (e.g., ROLE_STUDENT)
    Optional<Role> findByName(ERole name);
}