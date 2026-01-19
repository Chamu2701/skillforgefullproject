import React, { useState, useEffect } from 'react';
import CourseService from '../services/CourseService'; 
import QuizService from '../services/QuizService'; 
import { Trash2, Edit3 } from 'lucide-react'; 
// import QuizService from '../services/QuizService';

const InstructorDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [submissions, setSubmissions] = useState([]); 
  const [message, setMessage] = useState("");
  const [gradingData, setGradingData] = useState(null); 
  const [marks, setMarks] = useState("");

  useEffect(() => {
    loadCourses();
    loadSubmissions(); 
  }, []);

  const loadCourses = () => {
    CourseService.getInstructorCourses()
      .then((response) => setCourses(response.data))
      .catch((err) => console.error("Error fetching courses:", err));
  };

  const loadSubmissions = () => {
    // This calls your /api/quizzes/assignments/all endpoint
    QuizService.getAllSubmissions() 
      .then((response) => {
        setSubmissions(response.data);
      })
      .catch((err) => console.error("Error fetching submissions:", err));
  };

  const handleGradeSubmit = (e) => {
    e.preventDefault();
    if (!marks || isNaN(marks)) return alert("Please enter a valid numeric grade.");

    // MATCHES YOUR CONTROLLER: Long assignmentId = ... payload.get("assignmentId")
    const payload = {
      assignmentId: gradingData.assignmentId,
      grade: parseInt(marks), // matches 'int grade' in Java
      feedback: "Instructor graded"
    };

    QuizService.submitManualGrade(payload)
      .then(() => {
        alert("Grade submitted successfully!");
        setGradingData(null); 
        setMarks("");
        loadSubmissions(); // Refresh the list to show 'completed' status
      })
      .catch((err) => {
        console.error("Grading error:", err);
        alert("Failed to submit grade.");
      });
  };

  const handleDelete = (courseId) => {
    if (window.confirm("Warning: This will delete the course and all results. Proceed?")) {
      CourseService.deleteCourse(courseId)
        .then(() => {
          setMessage("Course deleted successfully!");
          loadCourses(); 
        })
        .catch((err) => console.error("Delete failed:", err));
    }
  };

  return (
    <div className="container mt-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Instructor Dashboard</h2>
      </div>

      {message && <div className="alert alert-success">{message}</div>}

      {/* --- GRADING UI --- */}
      {gradingData && (
        <div className="card border-primary mb-4 shadow">
          <div className="card-header bg-primary text-white d-flex justify-content-between">
            <span>Manual Grading: {gradingData.studentName}</span>
            <button className="btn-close btn-close-white" onClick={() => setGradingData(null)}></button>
          </div>
          <div className="card-body">
            <div className="p-3 bg-light border rounded mb-3">
               <strong>Student's Long Answer:</strong>
               <p className="mt-2" style={{ whiteSpace: 'pre-wrap' }}>{gradingData.studentAnswer}</p>
            </div>
            <form onSubmit={handleGradeSubmit} className="d-flex gap-3 align-items-center">
               <div className="flex-grow-1">
                 <label className="small fw-bold">Enter Marks:</label>
                 <input 
                   type="number" 
                   className="form-control" 
                   placeholder="e.g. 85" 
                   value={marks} 
                   onChange={(e) => setMarks(e.target.value)} 
                 />
               </div>
               <div className="mt-4">
                 <button type="submit" className="btn btn-success">Save Grade</button>
               </div>
            </form>
          </div>
        </div>
      )}

      {/* --- SUBMISSIONS TABLE --- */}
      <div className="card mb-5 shadow-sm">
        <div className="card-header bg-dark text-white">Student Quiz Submissions</div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Student</th>
                <th>Quiz</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {submissions.length > 0 ? (
                submissions.map((sub) => (
                  <tr key={sub.id}>
                    <td>{sub.student?.username || "Unknown Student"}</td>
                    <td>{sub.quiz?.courseId ? `Course ${sub.quiz.courseId}` : "General Quiz"}</td>
                    <td>
                      <span className={`badge ${sub.status === 'AWAITING_GRADE' ? 'bg-warning text-dark' : 'bg-success'}`}>
                        {sub.status}
                      </span>
                    </td>
                    <td>
                      {sub.status === 'AWAITING_GRADE' && (
                        <button 
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => setGradingData({
                            assignmentId: sub.id,
                            studentName: sub.student?.username,
                            studentAnswer: sub.longAnswerText // Matches the field in QuizAssignment.java
                          })}
                        >
                          <Edit3 size={14} className="me-1" /> Grade
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="4" className="text-center py-3">No submissions found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- COURSES --- */}
      <h4>Your Courses</h4>
      <div className="row mt-3">
        {courses.map((course) => (
          <div className="col-md-4 mb-4" key={course.id}>
            <div className="card h-100 shadow-sm">
              <div className="card-body">
                <h5 className="card-title text-primary">{course.title}</h5>
                <p className="card-text text-muted small">{course.description}</p>
              </div>
              <div className="card-footer bg-white border-top-0">
                <button className="btn btn-outline-danger btn-sm w-100" onClick={() => handleDelete(course.id)}>
                  <Trash2 size={16} className="me-1" /> Delete Course
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default InstructorDashboard;