package com.skillforge.skillforge_backend.models;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;

@Entity
@Table(name = "quizzes")
public class Quiz {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String title;
    
    // NEW FIELD ADDED HERE
    private String difficulty; // "Beginner", "Intermediate", "Advanced"

    // --- ADDED FOR ASSIGNMENT FEATURE (DO NOT REMOVE) ---
    @Transient 
    private List<Long> assignedStudentIds;

    // Inside Quiz.java

    @ManyToOne
    @JoinColumn(name = "course_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"}) 
    private Course course;

    @OneToMany(mappedBy = "quiz", cascade = CascadeType.ALL, fetch = FetchType.EAGER, orphanRemoval = true)
    @JsonManagedReference 
    private List<Question> questions;

    // Helper for Controller
    public Long getCourseId() {
        return (course != null) ? course.getId() : null;
    }

    // --- ADDED GETTER AND SETTER FOR ASSIGNMENTS (FIXES CONTROLLER ERROR) ---
    public List<Long> getAssignedStudentIds() {
        return assignedStudentIds;
    }

    public void setAssignedStudentIds(List<Long> assignedStudentIds) {
        this.assignedStudentIds = assignedStudentIds;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }

    public Course getCourse() { return course; }
    public void setCourse(Course course) { this.course = course; }

    public List<Question> getQuestions() { return questions; }
    public void setQuestions(List<Question> questions) { this.questions = questions; }
}