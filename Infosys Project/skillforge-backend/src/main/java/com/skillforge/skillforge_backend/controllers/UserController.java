package com.skillforge.skillforge_backend.controllers;

import com.skillforge.skillforge_backend.models.User;
import com.skillforge.skillforge_backend.models.QuizResult;
import com.skillforge.skillforge_backend.repository.UserRepository;
import com.skillforge.skillforge_backend.repository.ResultRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    UserRepository userRepository;

    @Autowired
    ResultRepository resultRepository; // Added this to fetch quiz scores

    /**
     * FIXED: Merged duplicate methods into one.
     * This lists all users who have the 'ROLE_STUDENT' role.
     */
    @GetMapping("/students")
    @PreAuthorize("hasRole('INSTRUCTOR') or hasRole('ADMIN')")
    public ResponseEntity<List<User>> getAllStudents() {
        List<User> students = userRepository.findAll().stream()
                .filter(user -> user.getRoles().stream()
                        .anyMatch(role -> role.getName().name().equals("ROLE_STUDENT")))
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(students);
    }

    /**
     * Detailed endpoint for the Instructor Dashboard to see real performance scores.
     */
    @GetMapping("/student-reports")
    @PreAuthorize("hasRole('INSTRUCTOR') or hasRole('ADMIN')")
    public ResponseEntity<List<Map<String, Object>>> getStudentReports() {
        // 1. Get all users who have the role 'ROLE_STUDENT'
        List<User> students = userRepository.findAll().stream()
            .filter(u -> u.getRoles().stream()
                .anyMatch(r -> r.getName().name().equals("ROLE_STUDENT")))
            .collect(Collectors.toList());

        List<Map<String, Object>> report = new ArrayList<>();

        for (User student : students) {
            Map<String, Object> data = new HashMap<>();
            data.put("id", student.getId());
            data.put("username", student.getUsername());
            data.put("email", student.getEmail());

            // 2. Fetch results for this specific student from the database
            List<QuizResult> results = resultRepository.findByUserId(student.getId());
            
            // 3. Calculate the average score (Percentage)
            double avg = results.stream()
                                .mapToInt(QuizResult::getScore)
                                .average()
                                .orElse(0.0); // If no quizzes taken, show 0%

            data.put("performance", Math.round(avg));
            report.add(data);
        }

        return ResponseEntity.ok(report);
    }
}