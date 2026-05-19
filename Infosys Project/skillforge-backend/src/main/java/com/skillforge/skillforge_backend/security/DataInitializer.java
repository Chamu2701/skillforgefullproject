package com.skillforge.skillforge_backend.security;

import com.skillforge.skillforge_backend.models.ERole;
import com.skillforge.skillforge_backend.models.Role;
import com.skillforge.skillforge_backend.repository.RoleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    RoleRepository roleRepository;

    @Override
    public void run(String... args) {
        try {
            // Check and insert ROLE_STUDENT
            if (roleRepository.findByName(ERole.ROLE_STUDENT).isEmpty()) {
                Role studentRole = new Role();
                studentRole.setName(ERole.ROLE_STUDENT);
                roleRepository.save(studentRole);
            }
            // Check and insert ROLE_INSTRUCTOR
            if (roleRepository.findByName(ERole.ROLE_INSTRUCTOR).isEmpty()) {
                Role instructorRole = new Role();
                instructorRole.setName(ERole.ROLE_INSTRUCTOR);
                roleRepository.save(instructorRole);
            }
            // Check and insert ROLE_ADMIN
            if (roleRepository.findByName(ERole.ROLE_ADMIN).isEmpty()) {
                Role adminRole = new Role();
                adminRole.setName(ERole.ROLE_ADMIN);
                roleRepository.save(adminRole);
            }
            System.out.println("✅ Roles have been successfully initialized in the database.");
        } catch (Exception e) {
            System.out.println("⚠️ Role initialization skipped or failed: " + e.getMessage());
        }
    }
}