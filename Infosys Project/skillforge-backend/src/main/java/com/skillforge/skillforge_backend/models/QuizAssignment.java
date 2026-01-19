    package com.skillforge.skillforge_backend.models;

    import jakarta.persistence.*;

    @Entity
    @Table(name = "quiz_assignments")
    public class QuizAssignment {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "quiz_id")
        private Long quizId;

        @Column(name = "student_id")
        private Long studentId;
        

        private String status = "pending";

        // --- ADDED FOR MANUAL SCORING FEATURE ---
        @Column(columnDefinition = "TEXT")
        private String longAnswerText;

        // Matches 'grade' in your Controller logic
        private Integer manualScore = 0;

        @Column(columnDefinition = "TEXT")
        private String instructorFeedback;

        // --- NEW: PROJECTED SCORE FIELD ---
        @Column(name = "projected_score")
        private Integer projectedScore = 0;
        // ----------------------------------------

        // --- EXISTING RELATIONSHIPS ---


    // Ensure you have these exact getters/setters

        @ManyToOne(fetch = FetchType.EAGER)
        @JoinColumn(name = "quiz_id", insertable = false, updatable = false)
        private Quiz quiz;

        @ManyToOne(fetch = FetchType.EAGER)
        @JoinColumn(name = "student_id", insertable = false, updatable = false)
        private User student;

        // --- GETTERS AND SETTERS ---

        public Integer getProjectedScore() { return projectedScore; }
        public void setProjectedScore(Integer projectedScore) { this.projectedScore = projectedScore; }

        public String getLongAnswerText() { return longAnswerText; }
        public void setLongAnswerText(String longAnswerText) { this.longAnswerText = longAnswerText; }

        public Integer getManualScore() { return manualScore; }
        public void setManualScore(Integer manualScore) { this.manualScore = manualScore; }

        public String getInstructorFeedback() { return instructorFeedback; }
        public void setInstructorFeedback(String instructorFeedback) { this.instructorFeedback = instructorFeedback; }

        public Quiz getQuiz() { return quiz; }
        public void setQuiz(Quiz quiz) { this.quiz = quiz; }

        public User getStudent() { return student; }
        public void setStudent(User student) { this.student = student; }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }

        public Long getQuizId() { return quizId; }
        public void setQuizId(Long quizId) { this.quizId = quizId; }

        public Long getStudentId() { return studentId; }
        public void setStudentId(Long studentId) { this.studentId = studentId; }

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }