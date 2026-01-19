package com.skillforge.skillforge_backend.repository;

import com.skillforge.skillforge_backend.models.QuizResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

public interface ResultRepository extends JpaRepository<QuizResult, Long> {
    
    // Existing: Get all marks for a student's dashboard
    List<QuizResult> findByUserId(Long userId);

    // NEW: Find a specific result to check for retake locks or level progression
    Optional<QuizResult> findByUserIdAndQuizId(Long userId, Long quizId);

    @Transactional
    @Modifying
    @Query("DELETE FROM QuizResult r WHERE r.quizId = :quizId")
    void deleteByQuizId(@Param("quizId") Long quizId);
    Optional<QuizResult> findFirstByUserIdOrderByIdDesc(Long userId);
}