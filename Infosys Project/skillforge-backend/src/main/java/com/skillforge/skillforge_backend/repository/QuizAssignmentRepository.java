package com.skillforge.skillforge_backend.repository;

import com.skillforge.skillforge_backend.models.QuizAssignment;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional; 

@Repository
public interface QuizAssignmentRepository extends JpaRepository<QuizAssignment, Long> {

    // FEATURE 1: Your existing Native Query Assignment - PRESERVED
    @Modifying
    @Transactional
    @Query(value = "INSERT INTO quiz_assignments (quiz_id, student_id) VALUES (?1, ?2)", nativeQuery = true)
    void assignToStudent(Long quizId, Long studentId);

    // FEATURE 2: Method to find only quizzes for a specific student - PRESERVED
    List<QuizAssignment> findByStudentId(Long studentId);

    // --- ADDED FOR MODULE 5: STATUS UPDATES ---
    // Finds the specific assignment so we can change 'pending' to 'completed' - PRESERVED
    // Optional<QuizAssignment> findByQuizIdAndStudentId(Long quizId, Long studentId);
    List<QuizAssignment> findByQuizIdAndStudentId(Long quizId, Long studentId);
    // NOTE: findAll() is inherited from JpaRepository, 
    // which allows your Instructor Dashboard to see all submissions.
}