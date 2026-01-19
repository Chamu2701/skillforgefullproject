package com.skillforge.skillforge_backend.controllers;

import com.skillforge.skillforge_backend.security.services.GeminiService;
import com.skillforge.skillforge_backend.models.*;
import com.skillforge.skillforge_backend.repository.*;
import com.skillforge.skillforge_backend.payload.GradeRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.json.JSONObject;
import org.json.JSONArray;

import java.util.Map;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600) 
@RestController
@RequestMapping("/api/quizzes")
public class QuizController {

    @Autowired QuizRepository quizRepository;
    @Autowired ResultRepository resultRepository;
    @Autowired CourseRepository courseRepository;
    @Autowired UserRepository userRepository;
    @Autowired QuizAssignmentRepository assignmentRepository;
    @Autowired private GeminiService geminiService;

    // --- GRADING ENDPOINTS ---
    @PostMapping("/manual-grade-v2")
    @PreAuthorize("hasRole('INSTRUCTOR') or hasRole('ADMIN')")
    public ResponseEntity<?> gradeLongAnswer(@RequestBody GradeRequest request) {
        return assignmentRepository.findById(request.getSubmissionId()).map(assignment -> {
            assignment.setManualScore(request.getMarks());
            assignment.setInstructorFeedback(request.getFeedback());
            assignment.setStatus("completed"); 
            assignmentRepository.save(assignment);
            return ResponseEntity.ok("Grade assigned successfully");
        }).orElse(ResponseEntity.status(404).body("Assignment not found"));
    }
    @PostMapping("/manual-grade")
@PreAuthorize("hasRole('INSTRUCTOR') or hasRole('ADMIN')")
public ResponseEntity<?> manualGrade(@RequestBody Map<String, Object> payload) {
    Long assignmentId = Long.valueOf(payload.get("assignmentId").toString());
    int grade = Integer.parseInt(payload.get("grade").toString()); 
    String feedback = payload.get("feedback").toString();

    return assignmentRepository.findById(assignmentId).map(assignment -> {
        assignment.setManualScore(grade); 
        assignment.setInstructorFeedback(feedback);
        assignment.setStatus("COMPLETED"); // Change status so it moves out of Awaiting Grade
        assignmentRepository.save(assignment);
        return ResponseEntity.ok("Grade submitted successfully!");
    }).orElse(ResponseEntity.status(404).body("Assignment not found"));
}

    // --- QUIZ MANAGEMENT (Updated Assignment Logic) ---
    @PostMapping("/create")
@PreAuthorize("hasRole('INSTRUCTOR') or hasRole('ADMIN')")
public ResponseEntity<?> createQuiz(@RequestBody Quiz quiz) {
    // 1. Handle Questions relationship
    if (quiz.getQuestions() != null) {
        quiz.getQuestions().forEach(q -> q.setQuiz(quiz));
    }

    // 2. Handle Course linkage
    if (quiz.getCourseId() != null) {
        courseRepository.findById(quiz.getCourseId())
            .ifPresent(c -> quiz.setDifficulty(c.getDifficulty()));
        
        Quiz existingQuiz = quizRepository.findByCourseId(quiz.getCourseId());
        if (existingQuiz != null) quiz.setId(existingQuiz.getId());
    }

    // 3. Save the Quiz first (Needed for the ID)
    Quiz savedQuiz = quizRepository.save(quiz);

    // 4. Create Assignments (Crucial Step)
    if (quiz.getAssignedStudentIds() != null && !quiz.getAssignedStudentIds().isEmpty()) {
        for (Long sId : quiz.getAssignedStudentIds()) {
            userRepository.findById(sId).ifPresent(student -> {
                QuizAssignment a = new QuizAssignment();
                a.setQuizId(savedQuiz.getId());
                a.setStudentId(student.getId());
                a.setStudent(student);
                a.setQuiz(savedQuiz);
                a.setStatus("pending");
                a.setProjectedScore(0);
                a.setManualScore(0);
                
                // SAVE TO DATABASE
                assignmentRepository.save(a);
                System.out.println("Assignment saved for student: " + sId); // Log to verify
            });
        }
    }
    return ResponseEntity.ok("Quiz Published and Assigned Successfully!");
}

    // --- STUDENT ENDPOINTS ---
    // @GetMapping("/student/{studentId}/details")
    // public ResponseEntity<List<QuizAssignment>> getDetailedAssignmentsForStudent(@PathVariable Long studentId) {
    //     return ResponseEntity.ok(assignmentRepository.findByStudentId(studentId));
    // }
    @GetMapping("/student/{studentId}/details")
public ResponseEntity<List<QuizAssignment>> getStudentDetails(@PathVariable Long studentId) {
    // This fetches the assignments from the repository
    List<QuizAssignment> list = assignmentRepository.findByStudentId(studentId);
    return ResponseEntity.ok(list);
}

    @PostMapping("/submit")
@PreAuthorize("hasRole('STUDENT') or hasRole('INSTRUCTOR') or hasRole('ADMIN')")
public ResponseEntity<?> submitResult(@RequestBody Map<String, Object> payload) {
    try {
        Long userId = Long.valueOf(payload.get("userId").toString());
        Long quizId = Long.valueOf(payload.get("quizId").toString());
        int score = Integer.parseInt(payload.get("score").toString());
        
        // Find the specific assignment for this student and this quiz
        List<QuizAssignment> assignments = assignmentRepository.findByQuizIdAndStudentId(quizId, userId);
        
        if (!assignments.isEmpty()) {
            QuizAssignment a = assignments.get(0);
            
            // Check if it's a long answer (manual grading) or MCQ (auto-complete)
            if (payload.get("longAnswerText") != null && !payload.get("longAnswerText").toString().isEmpty()) {
                a.setLongAnswerText(payload.get("longAnswerText").toString());
                a.setStatus("AWAITING_GRADE"); // Turns to AWAITING_GRADE for instructor
            } else {
                a.setStatus("completed"); // Turns to completed for MCQ/Short Answer
            }
            
            a.setProjectedScore(score);
            assignmentRepository.save(a);
            return ResponseEntity.ok("Assessment submitted successfully and status updated!");
        } else {
            return ResponseEntity.status(404).body("No assignment found for this student/quiz combination.");
        }
    } catch (Exception e) {
        return ResponseEntity.status(500).body("Error updating status: " + e.getMessage());
    }
}

    @GetMapping("/performance/{userId}")
public ResponseEntity<Double> getPerformance(@PathVariable Long userId) {
    List<QuizAssignment> assignments = assignmentRepository.findByStudentId(userId);
    if (assignments.isEmpty()) return ResponseEntity.ok(0.0);
    
    return ResponseEntity.ok(assignments.stream()
            .filter(a -> "completed".equals(a.getStatus()) || "AWAITING_GRADE".equals(a.getStatus()))
            .mapToDouble(a -> {
                int p = (a.getProjectedScore() != null) ? a.getProjectedScore() : 0;
                int m = (a.getManualScore() != null) ? a.getManualScore() : 0;
                return (double) p + m;
            })
            .average()
            .orElse(0.0));
}

    // --- AI GENERATION ---
    @PostMapping("/generate-ai")
    public List<Question> generateAI(@RequestBody Map<String, Object> request) {
        String topic = request.get("topic").toString();
        String difficulty = request.get("difficulty").toString();
        int count = Integer.parseInt(request.getOrDefault("count", 10).toString());
        String rawResponse = geminiService.generateQuizJson(topic, difficulty, count);
        return parseGeminiQuestions(rawResponse, topic, false); 
    }

    @PostMapping("/generate-ai-short")
    public ResponseEntity<?> generateAIShort(@RequestBody Map<String, Object> request) {
        String topic = request.get("topic").toString();
        String difficulty = request.get("difficulty").toString();
        int count = Integer.parseInt(request.getOrDefault("count", 10).toString());
        String rawResponse = geminiService.generateShortAnswerKeywordsJson(topic, difficulty, count);
        return ResponseEntity.ok(parseGeminiQuestions(rawResponse, topic, true));
    }

    @PostMapping("/generate-ai-long")
    public ResponseEntity<?> generateAILong(@RequestBody Map<String, Object> request) {
        String topic = request.get("topic").toString();
        String difficulty = request.get("difficulty").toString();
        int count = Integer.parseInt(request.getOrDefault("count", 5).toString());
        String rawResponse = geminiService.generateLongAnswerJson(topic, difficulty, count);
        return ResponseEntity.ok(parseGeminiLongQuestions(rawResponse));
    }

    // --- UTILITIES ---
    private List<Question> parseGeminiQuestions(String rawResponse, String topic, boolean isShort) {
        if (rawResponse == null || rawResponse.contains("ERROR")) return new ArrayList<>();
        try {
            int start = rawResponse.indexOf("[");
            int end = rawResponse.lastIndexOf("]");
            String jsonPart = rawResponse.substring(start, end + 1).replaceAll("\\\\(?![/u\"\\\\bfnrt])", "");
            JSONArray array = new JSONArray(jsonPart);
            List<Question> questions = new ArrayList<>();

            for (int i = 0; i < array.length(); i++) {
                JSONObject obj = array.getJSONObject(i);
                Question q = new Question();
                q.setQuestionText(obj.optString("questionText", "Topic: " + topic));
                
                if (isShort) {
                    q.setOptionA(""); q.setOptionB(""); q.setOptionC(""); q.setOptionD("");
                    JSONArray kw = obj.optJSONArray("keywords");
                    List<String> kwList = new ArrayList<>();
                    if (kw != null) for(int j=0; j<kw.length(); j++) kwList.add(kw.getString(j));
                    q.setRightAnswer(String.join(", ", kwList));
                } else {
                    q.setOptionA(obj.optString("optionA")); q.setOptionB(obj.optString("optionB"));
                    q.setOptionC(obj.optString("optionC")); q.setOptionD(obj.optString("optionD"));
                    q.setRightAnswer(obj.optString("rightAnswer", "A"));
                }
                questions.add(q);
            }
            return questions;
        } catch (Exception e) { return new ArrayList<>(); }
    }

    private List<Question> parseGeminiLongQuestions(String rawResponse) {
        if (rawResponse == null || rawResponse.contains("ERROR")) return new ArrayList<>();
        try {
            int start = rawResponse.indexOf("[");
            int end = rawResponse.lastIndexOf("]");
            JSONArray array = new JSONArray(rawResponse.substring(start, end + 1));
            List<Question> questions = new ArrayList<>();
            for (int i = 0; i < array.length(); i++) {
                JSONObject obj = array.getJSONObject(i);
                Question q = new Question();
                q.setQuestionText(obj.getString("questionText"));
                q.setOptionA(""); q.setOptionB(""); q.setOptionC(""); q.setOptionD("");
                q.setRightAnswer(""); 
                questions.add(q);
            }
            return questions;
        } catch (Exception e) { return new ArrayList<>(); }
    }

    @GetMapping("/course/{courseId}")
    public ResponseEntity<Quiz> getQuizByCourse(@PathVariable Long courseId) {
        return ResponseEntity.ok(quizRepository.findByCourseId(courseId));
    }
    

    // Add this to QuizController.java
    // This provides the data for the "Assignment Analytics" table
    @GetMapping("/all-assignments")
    @PreAuthorize("hasRole('INSTRUCTOR') or hasRole('ADMIN')")
    public ResponseEntity<List<QuizAssignment>> getAllAssignments() {
        try {
            List<QuizAssignment> assignments = assignmentRepository.findAll();
            // Log to console to verify data is being picked up
            System.out.println("Analytics Request: Found " + assignments.size() + " assignments.");
            return ResponseEntity.ok(assignments);
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }
    @GetMapping("/suggestion/{userId}")
    public ResponseEntity<?> getDashboardSuggestion(@PathVariable Long userId) {
        return resultRepository.findFirstByUserIdOrderByIdDesc(userId)
            .map(lastResult -> {
                Optional<Quiz> quizOpt = quizRepository.findById(lastResult.getQuizId());
                String msg = quizOpt.isPresent() ? (lastResult.getScore() >= 60 ? "Great job!" : "Review materials.") : "Complete your next quiz!";
                return ResponseEntity.ok(java.util.Map.of("suggestion", msg, "hasStarted", true));
            }).orElse(ResponseEntity.ok(java.util.Map.of("suggestion", "Welcome!", "hasStarted", false)));
    }

    @GetMapping("/performance-results")
    @PreAuthorize("hasRole('INSTRUCTOR') or hasRole('ADMIN')")
    public ResponseEntity<List<Map<String, Object>>> getPerformanceResults() {
        List<QuizAssignment> assignments = assignmentRepository.findAll();

        List<Map<String, Object>> performanceList = assignments.stream()
            .filter(a -> !"pending".equalsIgnoreCase(a.getStatus())) 
            .map(a -> {
                // Use HashMap to explicitly define the Map<String, Object> type
                Map<String, Object> map = new java.util.HashMap<>();
                
                map.put("studentName", a.getStudent() != null ? a.getStudent().getUsername() : "Unknown");
                map.put("quizTitle", a.getQuiz() != null ? a.getQuiz().getTitle() : "N/A");
                
                // Logic: Use Manual Score if available (graded), otherwise use Projected Score (MCQ)
                int finalScore = 0;
                if (a.getManualScore() != null && a.getManualScore() > 0) {
                    finalScore = a.getManualScore();
                } else if (a.getProjectedScore() != null) {
                    finalScore = a.getProjectedScore();
                }
                
                map.put("score", finalScore);
                // Using a fallback for date if null
                map.put("dateSubmitted", java.time.LocalDateTime.now().toString()); 
                
                return map;
            }).collect(Collectors.toList());

        return ResponseEntity.ok(performanceList);
    }
}