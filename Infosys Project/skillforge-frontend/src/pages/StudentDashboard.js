
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import CourseService from "../services/CourseService";
import QuizService from "../services/QuizService";
import AuthService from "../services/AuthService";
import axios from "axios"; 

// --- UPDATED IMPORTS FOR CHARTS ---
import { Pie, Line } from 'react-chartjs-2';
import { 
  Chart as ChartJS, 
  ArcElement, Tooltip, Legend, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  Title, 
  Filler 
} from 'chart.js';

// Register All Chart Components
ChartJS.register(
  ArcElement, Tooltip, Legend, 
  CategoryScale, LinearScale, PointElement, LineElement, Title, Filler
);

const StudentDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [performance, setPerformance] = useState(0);
  const [results, setResults] = useState({});
  const [suggestion, setSuggestion] = useState({ msg: "", hasStarted: false });
  const [assignedQuizIds, setAssignedQuizIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rawAssignments, setRawAssignments] = useState([]);
  // Inside StudentDashboard component
const [assignments, setAssignments] = useState([]); // To track pending tasks
const [allResults, setAllResults] = useState([]);   // To track performance/scores

  const user = AuthService.getCurrentUser();

  useEffect(() => {
    if (!user?.id) return;

    QuizService.getPerformance(user.id)
      .then(res => setPerformance(res.data))
      .catch(err => console.error("Error fetching performance:", err));

    QuizService.getSuggestion(user.id)
      .then(res => {
        setSuggestion({ 
          msg: res.data.suggestion, 
          hasStarted: res.data.hasStarted 
        });
      })
      .catch(err => console.error("Error fetching suggestion:", err));

    axios
      .get(`https://skillforge-backend-6jrp.onrender.com/api/quizzes/student/${user.id}`, {
        headers: { Authorization: `Bearer ${user.accessToken}` },
      })
      .then((res) => {
        const ids = res.data.map(quiz => quiz.courseId);
        setAssignedQuizIds(ids);
      })
      .catch((err) => console.error("Error fetching assignments:", err));

    CourseService.getAllCourses()
      .then(res => {
        setCourses(res.data);
        return axios.get(`https://skillforge-backend-6jrp.onrender.com/api/quizzes/student/${user.id}/details`, {
          headers: { Authorization: `Bearer ${user.accessToken}` },
        });
      })
      .then(assignmentRes => {
        const resultMap = {};
        if (assignmentRes.data) {
          setRawAssignments(assignmentRes.data);
          assignmentRes.data.forEach(assignment => {
            const totalScore = (assignment.projectedScore || 0) + (assignment.manualScore || 0);
            const courseId = assignment.quiz?.courseId;

            if (courseId) {
              if (!resultMap[courseId] || totalScore > resultMap[courseId].score) {
                resultMap[courseId] = {
                  score: totalScore,
                  feedback: assignment.instructorFeedback,
                  attempted: assignment.status === "COMPLETED" || totalScore > 0 
                };
              }
            }
          });
        }
        setResults(resultMap);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error loading dashboard data:", err);
        setLoading(false);
      });

  }, []);

  // --- EXISTING PIE CHART LOGIC ---
  const preparePieData = () => {
    const ids = courses
      .filter(c => assignedQuizIds.includes(c.id) || results[c.id])
      .map(c => c.id);

    const dataValues = [];
    const backgroundColors = [];
    const attemptedFlags = [];
    const labels = [];
    const vibrantPalette = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40', '#45f542'];

    ids.forEach((id, index) => {
      const course = courses.find(c => c.id === id);
      const result = results[id];
      const isAttempted = result && result.attempted === true;
      labels.push(course.title);
      attemptedFlags.push(isAttempted);
      backgroundColors.push(isAttempted ? vibrantPalette[index % vibrantPalette.length] : '#E0E0E0');
      dataValues.push(isAttempted && result.score > 0 ? result.score : 8);
    });

    return {
      labels: labels,
      datasets: [{
        data: dataValues,
        backgroundColor: backgroundColors,
        extraInfo: attemptedFlags,
        hoverOffset: 15,
        borderWidth: 2,
      }]
    };
  };
  const prepareLineData = () => {
  const attemptedAssignments = rawAssignments.filter(a => 
    a.status === "COMPLETED" || ((a.projectedScore || 0) + (a.manualScore || 0)) > 0
  );

  // Sort by date, using createdAt as a fallback for dateSubmitted
  const sortedData = [...attemptedAssignments].sort((a, b) => 
    new Date(a.dateSubmitted || a.createdAt || Date.now()) - new Date(b.dateSubmitted || b.createdAt || Date.now())
  );

  return {
    labels: sortedData.map((a, index) => {
      const dateVal = a.dateSubmitted || a.createdAt;
      // If date is valid, show it; otherwise, show "Quiz 1", "Quiz 2", etc.
      return dateVal ? new Date(dateVal).toLocaleDateString() : `Attempt ${index + 1}`;
    }), 
    datasets: [
      {
        label: 'Score progression (%)',
        data: sortedData.map(a => (a.projectedScore || 0) + (a.manualScore || 0)),
        fill: true,
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        borderColor: '#36A2EB',
        tension: 0.4,
        pointRadius: 5,
        pointBackgroundColor: '#36A2EB',
      },
    ],
  };
};

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { mode: 'index', intersect: false },
    },
    scales: {
      y: { min: 0, max: 100, title: { display: true, text: 'Score %' } },
      x: { title: { display: true, text: 'Timeline' } }
    }
  };

  const getEmbedUrl = (url) => {
    if (!url) return "";
    if (url.includes("youtube.com/watch?v=")) return url.replace("watch?v=", "embed/");
    if (url.includes("youtu.be/")) return url.replace("youtu.be/", "www.youtube.com/embed/");
    return url;
  };

  const getFeedbackStyles = (score) => {
    if (score === undefined || score === null) return { color: "secondary", msg: "Not attempted yet" };
    if (score >= 80) return { color: "success", msg: "Excellent marks!" };
    if (score >= 60) return { color: "warning", msg: "Good! Level unlocked." };
    return { color: "danger", msg: "Score at least 60% to unlock the next level." };
  };
//   const getDashboardSuggestion = () => {
//   // 1. Check for scores under 50% using your 'results' state
//   // We look for any result where attempted is true and score is low
//   const resultValues = Object.values(results);
//   const needsHelp = resultValues.find(r => r.attempted && r.score < 50);

//   if (needsHelp) {
//     return `💡 Tip: We noticed one of your quizzes was a bit tough. Why not review the materials and try again?`;
//   }

//   // 2. Count pending assignments by checking which visibleCourses 
//   // do NOT have an entry in the 'results' object yet
//   const pendingCount = visibleCourses.filter(course => !results[course.id] || !results[course.id].attempted).length;

//   if (pendingCount > 0) {
//     return `🚀 You have ${pendingCount} quiz${pendingCount > 1 ? 's' : ''} waiting for you. Ready to level up?`;
//   }

//   // 3. Default message if everything is done
//   return "✅ You're all caught up! Great job maintaining your progress.";
// };
const getDashboardSuggestion = () => {
  // 1. Convert the results object into an array and filter for attempted ones
  const resultEntries = Object.entries(results)
    .map(([courseId, data]) => ({ courseId, ...data }))
    .filter(r => r.attempted);

  // 2. Find the entry with the lowest score
  let lowestResult = null;
  if (resultEntries.length > 0) {
    lowestResult = resultEntries.reduce((prev, curr) => (prev.score < curr.score) ? prev : curr);
  }

  // 3. Recommendation logic based on the lowest score
  if (lowestResult && lowestResult.score < 70) {
    // Find the course title by matching IDs from the visibleCourses list
    const courseInfo = visibleCourses.find(c => String(c.id) === String(lowestResult.courseId));
    const displayName = courseInfo ? courseInfo.title : "this quiz";

    return `💡 Tip: We noticed ${displayName} was a bit tough (${lowestResult.score}%). Why not review the material and try again to improve your score?`;
  }

  // 4. Pending Assignment logic
  const pendingCount = visibleCourses.filter(course => !results[course.id] || !results[course.id].attempted).length;

  if (pendingCount > 0) {
    const nextCourse = visibleCourses.find(course => !results[course.id] || !results[course.id].attempted);
    return `🚀 Ready to level up? Your next assignment "${nextCourse?.title}" is waiting for you!`;
  }

  // 5. Default Success Message
  return "✅ You're all caught up! Great job maintaining your progress.";
};


// const isLocked = (course) => {
//   const diff = course.difficulty;

//   // 1. Beginners are always unlocked
//   if (!diff || diff === "Beginner") return false;

//   // 2. To unlock Intermediate, check the Beginner course of the SAME topic
//   if (diff === "Intermediate") {
//     const matchingBeginner = courses.find(c => 
//       c.topic === course.topic && c.difficulty === "Beginner"
//     );
//     // If no beginner exists for this topic, unlock it by default or keep it locked? 
//     // Usually, we check if the matching one is passed:
//     return !(results[matchingBeginner?.id]?.score >= 60);
//   }

//   // 3. To unlock Advanced, check the Intermediate course of the SAME topic
//   if (diff === "Advanced") {
//     const matchingIntermediate = courses.find(c => 
//       c.topic === course.topic && c.difficulty === "Intermediate"
//     );
//     return !(results[matchingIntermediate?.id]?.score >= 60);
//   }

//   return false;
// };

//   const isLocked = (course) => {
//   // If it's a Beginner course, it's never locked
//   if (course.difficulty === "Beginner") return false;

//   // Find the previous course (e.g., if this is Intermediate, find the Beginner one)
//   // This depends on how your courses are ordered, but usually, we check if 
//   // ANY beginner course in the same topic is completed.
//   const previousLevelCompleted = visibleCourses.some(c => 
//     c.difficulty === "Beginner" && 
//     results[c.id]?.score >= 60 // Adjust passing threshold as needed
//   );

//   return !previousLevelCompleted;
// };

const isLocked = (course) => {
  const diff = course.difficulty;

  // 1. Beginner level is always unlocked
  if (diff === "Beginner") return false;

  // 2. To unlock Intermediate, must pass Beginner with >= 60%
  if (diff === "Intermediate") {
    const beginnerPassed = visibleCourses.some(c => 
      c.topic === course.topic && 
      c.difficulty === "Beginner" && 
      results[String(c.id)]?.score >= 60
    );
    return !beginnerPassed;
  }

  // 3. To unlock Advanced, must pass Intermediate with >= 60%
  if (diff === "Advanced") {
    const intermediatePassed = visibleCourses.some(c => 
      c.topic === course.topic && 
      c.difficulty === "Intermediate" && 
      results[String(c.id)]?.score >= 60
    );
    return !intermediatePassed;
  }

  return false;
};

  const visibleCourses = courses.filter(course => 
    assignedQuizIds.includes(course.id) || results[course.id] !== undefined
  );

return (
  <div className="container mt-4 pb-5">
    {/* 1. ADAPTIVE YELLOW WELCOME BANNER (TOP) */}
    <div className="card border-0 shadow-sm mb-4" style={{ backgroundColor: '#FFF9C4', borderRadius: '15px' }}>
      <div className="card-body p-4">
        <div className="d-flex align-items-center">
          <div className="display-6 me-3">👋</div>
          <div>
            <h3 className="fw-bold mb-1">Welcome back, {user?.username || 'Learner'}!</h3>
<p className="text-muted mb-0 fw-medium">
              {/* This dynamically calls your logic to show suggestions or "Caught up" messages */}
              {getDashboardSuggestion()}
            </p>
          </div>
        </div>
      </div>
    </div>

    {/* 2. SUGGESTION ALERT (INFO/WARNING) */}
    {/* <div className={`alert shadow-sm border-0 d-flex align-items-center mb-4 ${suggestion.hasStarted ? 'alert-info' : 'alert-warning'}`}>
      <div className="me-3" style={{ fontSize: "1.8rem" }}>{suggestion.hasStarted ? "🎯" : "👋"}</div>
      <div className="flex-grow-1">
        <h6 className="fw-bold mb-0">{suggestion.hasStarted ? "Suggested Next Step" : "Welcome to SkillForge"}</h6>
        <p className="mb-0 small">{suggestion.msg || "Loading your progress..."}</p>
      </div>
    </div> */}
    
    {/* 3. OVERALL PATH PROGRESS CARD */}
    <div className="card bg-white border-0 shadow-sm p-4 mb-4 overflow-hidden position-relative">
      <div className="row align-items-center">
        <div className="col-md-8 text-start">
          <h3 className="fw-bold">Your Progress Overview</h3>
          <p className="text-muted">
            You have completed <strong>{performance.toFixed(1)}%</strong> of your path 
            across <strong>{visibleCourses.length}</strong> assigned {visibleCourses.length === 1 ? 'quiz' : 'quizzes'}.
          </p>
          <div className="progress mb-3" style={{ height: "12px", borderRadius: "10px" }}>
            <div className="progress-bar bg-primary progress-bar-striped progress-bar-animated" style={{ width: `${performance}%` }}></div>
          </div>
        </div>
        <div className="col-md-4 text-md-end text-center mt-3 mt-md-0">
          <button className="btn btn-dark shadow-sm px-4 py-2 fw-bold" data-bs-toggle="modal" data-bs-target="#performanceModal">
            📊 View Detailed Analytics
          </button>
        </div>
      </div>
    </div>

    <h4 className="mb-4 fw-bold">📚 Your Assignments</h4>

    {/* 4. ASSIGNMENT CARDS GRID */}
    {loading ? (
      <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
    ) : (
      <div className="row">
        {visibleCourses.map(course => {
          const resultData = results[course.id]; 
          const score = resultData?.score;
          const statusStyles = getFeedbackStyles(resultData ? score : null);
          const locked = isLocked(course);
          const isMaxScore = score === 100;

          return (
            <div className="col-md-6 mb-4" key={course.id}>
              <div className={`card h-100 shadow-sm border-0 ${locked ? "opacity-75" : ""}`}>
                <div className="card-body d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="fw-bold m-0">{course.title}</h5>
                    <span className="badge bg-info">{course.difficulty}</span>
                  </div>

                  {/* Course Content */}
                  {course.materialType === "Video Link" ? (
                    <div className="ratio ratio-16x9 mb-3 shadow-sm rounded overflow-hidden">
                      <iframe src={getEmbedUrl(course.contentUrl)} title={course.title} allowFullScreen></iframe>
                    </div>
                  ) : (
                    <div className="mb-3 text-center p-4 bg-light rounded">
                      <a href={course.contentUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline-primary">Open Material</a>
                    </div>
                  )}

                  <p className="text-muted small">{course.description}</p>

                  {/* Quiz Results & Feedback */}
                  {resultData && resultData.attempted && (
                    <div className="mt-auto pt-2">
                      <div className="d-flex justify-content-between small mb-1">
                        <span>Highest Score</span>
                        <span className={`fw-bold text-${statusStyles.color}`}>{score}%</span>
                      </div>
                      <div className="progress" style={{ height: "10px" }}>
                        <div className={`progress-bar bg-${statusStyles.color}`} style={{ width: `${score}%` }}></div>
                      </div>
                      <p className={`small mt-2 fw-bold text-${statusStyles.color}`}>{statusStyles.msg}</p>
                      
                      {resultData.feedback && (
                        <div className="mt-2 p-2 bg-light rounded border-start border-4 border-info">
                          <small className="text-dark d-block fw-bold">Instructor Feedback:</small>
                          <small className="text-muted italic">"{resultData.feedback}"</small>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-3">
                    {locked ? (
                      <button className="btn btn-secondary w-100 disabled">🔒 Complete Previous Level First</button>
                    ) : (!resultData || !resultData.attempted) ? (
                      <Link to={`/take-quiz/${course.id}`} className="btn btn-success w-100">Take Quiz</Link>
                    ) : isMaxScore ? (
                      <button className="btn btn-success w-100 disabled">✔ Mastered (100%)</button>
                    ) : (
                      <Link to={`/take-quiz/${course.id}`} className="btn btn-outline-primary w-100">Retake Quiz</Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    )}

    {/* 5. MODAL FOR PIE CHART & LINE CHART */}
    <div className="modal fade" id="performanceModal" tabIndex="-1" aria-hidden="true">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg">
          <div className="modal-header bg-dark text-white border-0">
            <h5 className="modal-title fw-bold">📊 Analytics & Progression Report</h5>
            <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
          </div>
          <div className="modal-body p-4">
            <div className="row">
              {/* Topic-wise Performance */}
              <div className="col-md-6 border-end">
                <h6 className="fw-bold text-center mb-3">Topic-wise Performance</h6>
                <div style={{ height: '250px' }}>
                  <Pie 
                    data={preparePieData()} 
                    options={{
                      maintainAspectRatio: false,
                      plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 10 } } }
                    }} 
                  />
                </div>
              </div>
              {/* Skill Trend Line Chart */}
              <div className="col-md-6">
                <h6 className="fw-bold text-center mb-3">📈 Adaptive Skill Trend</h6>
                <div style={{ height: '250px' }}>
                  <Line data={prepareLineData()} options={lineOptions} />
                </div>
              </div>
            </div>
            <p className="text-muted text-center small mt-4">
              This report tracks your journey from Beginner to Advanced topics over time.
            </p>
          </div>
          <div className="modal-footer border-0">
            <button type="button" className="btn btn-secondary px-4" data-bs-dismiss="modal">Close</button>
          </div>
        </div>
      </div>
    </div>
  </div>
);
};
export default StudentDashboard;