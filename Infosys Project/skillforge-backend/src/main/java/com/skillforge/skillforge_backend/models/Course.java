package com.skillforge.skillforge_backend.models;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "courses")
@Data
@NoArgsConstructor
public class Course {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String title;

    @NotBlank
    @Column(columnDefinition = "TEXT")
    private String description;

    private String subject;
    
    private String difficulty; // Beginner, Intermediate, Advanced

    private String materialType; // Video, PDF, Link
    
    private String contentUrl; // The link to the video/PDF

    private Long instructorId; // To link the course to the creator

    public Course(String title, String description, String subject, String difficulty, String materialType, String contentUrl, Long instructorId) {
        this.title = title;
        this.description = description;
        this.subject = subject;
        this.difficulty = difficulty;
        this.materialType = materialType;
        this.contentUrl = contentUrl;
        this.instructorId = instructorId;
    }
}