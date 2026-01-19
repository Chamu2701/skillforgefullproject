package com.skillforge.skillforge_backend.payload;

public class GradeRequest {
    private Long submissionId; // This matches 'assignmentId'
    private int marks;         // This matches 'grade'
    private String feedback;

    // Getters and Setters
    public Long getSubmissionId() { return submissionId; }
    public void setSubmissionId(Long submissionId) { this.submissionId = submissionId; }
    public int getMarks() { return marks; }
    public void setMarks(int marks) { this.marks = marks; }
    public String getFeedback() { return feedback; }
    public void setFeedback(String feedback) { this.feedback = feedback; }
}