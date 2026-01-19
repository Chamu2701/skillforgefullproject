package com.skillforge.skillforge_backend.payload.request;

import java.util.Set;
import jakarta.validation.constraints.*;

public class SignupRequest {
    @NotBlank
    private String username;

    @NotBlank
    @Email
    private String email;

    private Set<String> role; // Role from frontend select box

    @NotBlank
    private String password;

    // Getters and Setters
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public Set<String> getRole() { return role; }
    public void setRole(Set<String> role) { this.role = role; }
    // NEW FIELD: Optional key for admin registration
    private String registrationKey; 

    // Add Getter and Setter for registrationKey
    public String getRegistrationKey() {
        return registrationKey;
    }

    public void setRegistrationKey(String registrationKey) {
        this.registrationKey = registrationKey;
    }
}