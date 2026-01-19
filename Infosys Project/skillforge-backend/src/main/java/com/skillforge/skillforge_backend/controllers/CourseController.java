package com.skillforge.skillforge_backend.controllers;

import com.skillforge.skillforge_backend.models.Course;
import com.skillforge.skillforge_backend.models.Quiz;
import com.skillforge.skillforge_backend.repository.CourseRepository;
import com.skillforge.skillforge_backend.repository.QuizRepository;
import com.skillforge.skillforge_backend.repository.ResultRepository;
import com.skillforge.skillforge_backend.security.services.UserDetailsImpl;
import com.skillforge.skillforge_backend.payload.response.MessageResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@CrossOrigin(origins = "http://localhost:3000", maxAge = 3600, allowCredentials = "true")
@RestController
@RequestMapping("/api/courses")
public class CourseController {

    @Autowired
    CourseRepository courseRepository;

    @Autowired
    QuizRepository quizRepository;

    @Autowired
    ResultRepository resultRepository;

    // 1. GET ALL COURSES (Existing: For Students Dashboard)
    @GetMapping("/all")
    public List<Course> getAllCourses() {
        return courseRepository.findAll();
    }

    // 2. GET SINGLE COURSE BY ID (Fixed: Used for Manage Quiz Page)
    @GetMapping("/{id}")
    public ResponseEntity<?> getCourseById(@PathVariable Long id) {
        Optional<Course> courseData = courseRepository.findById(id);
        
        if (courseData.isPresent()) {
            return ResponseEntity.ok(courseData.get());
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                                 .body(new MessageResponse("Error: Course not found!"));
        }
    }

    // 3. GET ALL QUIZZES (New: For Learning Path Progression)
    @GetMapping("/quizzes/all")
    public List<Quiz> getAllQuizzes() {
        return quizRepository.findAll();
    }

    // 4. CREATE COURSE (Existing: For Instructors)
    @PostMapping("/create")
    @PreAuthorize("hasRole('INSTRUCTOR') or hasRole('ADMIN')")
    public ResponseEntity<?> createCourse(@RequestBody Course course, Authentication authentication) {
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        course.setInstructorId(userDetails.getId());
        courseRepository.save(course);
        return ResponseEntity.ok(new MessageResponse("Course material uploaded successfully!"));
    }

    // 5. GET INSTRUCTOR COURSES (Existing: For My Courses Tab)
    @GetMapping("/instructor")
    @PreAuthorize("hasRole('INSTRUCTOR') or hasRole('ADMIN')")
    public ResponseEntity<?> getInstructorCourses(Authentication authentication) {
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        return ResponseEntity.ok(courseRepository.findByInstructorId(userDetails.getId()));
    }

    // 6. DELETE COURSE (Existing: Cascading Delete Logic)
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('INSTRUCTOR') or hasRole('ADMIN')")
    @Transactional
    public ResponseEntity<?> deleteCourse(@PathVariable Long id, Authentication authentication) {
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        Optional<Course> courseData = courseRepository.findById(id);

        if (courseData.isPresent()) {
            Course course = courseData.get();
            
            // Authorization Check
            if (course.getInstructorId().equals(userDetails.getId()) || 
                userDetails.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"))) {
                
                try {
                    Quiz quiz = quizRepository.findByCourseId(id);
                    
                    if (quiz != null) {
                        // Delete results first, then quiz
                        resultRepository.deleteByQuizId(quiz.getId());
                        quizRepository.delete(quiz);
                    }
                    
                    courseRepository.deleteById(id);
                    return ResponseEntity.ok(new MessageResponse("Course and all associated data deleted successfully!"));
                } catch (Exception e) {
                    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                                         .body(new MessageResponse("Error: " + e.getMessage()));
                }
            } else {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                                     .body(new MessageResponse("Error: Unauthorized deletion attempt!"));
            }
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new MessageResponse("Error: Course not found!"));
    }
}