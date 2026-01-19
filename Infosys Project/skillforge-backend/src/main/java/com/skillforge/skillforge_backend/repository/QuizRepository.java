package com.skillforge.skillforge_backend.repository;

import com.skillforge.skillforge_backend.models.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface QuizRepository extends JpaRepository<Quiz, Long> {

    // Fixes the startup error by explicitly looking for the ID inside the Course object
    @Query("SELECT q FROM Quiz q WHERE q.course.id = :courseId")
    Quiz findByCourseId(@Param("courseId") Long courseId);

    @Transactional
    @Modifying
    @Query("DELETE FROM Quiz q WHERE q.course.id = :courseId")
    void deleteByCourseId(@Param("courseId") Long courseId);
}