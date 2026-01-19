import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import QuizService from "../services/QuizService";
import AuthService from "../services/AuthService";

const QuizPage = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  
  const [timeLeft, setTimeLeft] = useState(0); 
  const [isFinished, setIsFinished] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  
  const currentUser = AuthService.getCurrentUser();

  // useEffect(() => {
  //   QuizService.getQuizByCourse(courseId)
  //     .then((res) => {
  //       setQuiz(res.data);
  //       setLoading(false);
  //       if (res.data.questions) {
  //         setTimeLeft(res.data.questions.length * 60);
  //       }
  //     })
  //     .catch((err) => {
  //       console.error("No quiz found for this course", err);
  //       setLoading(false);
  //     });
  // }, [courseId]);
  useEffect(() => {
    QuizService.getQuizByCourse(courseId)
      .then((res) => {
        setQuiz(res.data);
        setLoading(false);
        
        if (res.data.questions) {
          // DYNAMIC TIMER CALCULATION:
          let totalSeconds = 0;

          res.data.questions.forEach((q) => {
            // Check if it's a Long Answer (no options AND no rightAnswer for keywords)
            const isLongAnswer = (!q.optionA || q.optionA === "") && (!q.rightAnswer || q.rightAnswer.trim() === "");
            
            if (isLongAnswer) {
              totalSeconds += 300; // 5 minutes
            } else {
              totalSeconds += 60;  // 1 minute (MCQ or Short Answer)
            }
          });

          setTimeLeft(totalSeconds);
        }
      })
      .catch((err) => {
        console.error("No quiz found for this course", err);
        setLoading(false);
      });
  }, [courseId]);

  useEffect(() => {
    if (timeLeft > 0 && !isFinished) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && quiz && !isFinished) {
      calculateAndSubmit(); 
    }
  }, [timeLeft, isFinished, quiz]);

  const handleOptionChange = (questionId, option) => {
    setSelectedAnswers({ ...selectedAnswers, [questionId]: option });
  };

  const handleInputChange = (questionId, value) => {
    setSelectedAnswers({ ...selectedAnswers, [questionId]: value });
  };

  const isShortAnswerCorrect = (studentAnswer, keywordsStr) => {
    if (!studentAnswer || !keywordsStr) return false;
    const keywords = keywordsStr.split(", ");
    const lowerAnswer = studentAnswer.toLowerCase();
    let matches = 0;
    
    keywords.forEach(kw => {
      if (lowerAnswer.includes(kw.toLowerCase().trim())) {
        matches++;
      }
    });
    return matches >= 1; 
  };

  // --- UPDATED SUBMISSION LOGIC ---
  const calculateAndSubmit = () => {
    let scoreCount = 0;
    let longAnswerContent = "";

    quiz.questions.forEach((q) => {
      const isShortOrLongAnswer = !q.optionA || q.optionA === "";
      
      if (isShortOrLongAnswer) {
        // If it's a Long Answer (no keywords/rightAnswer defined)
        if (!q.rightAnswer || q.rightAnswer.trim() === "") {
          // Accumulate the text for the instructor. 
          // If there are multiple long answers, we join them with a newline.
          const answer = selectedAnswers[q.id] || "";
          if (answer) {
              longAnswerContent += (longAnswerContent ? "\n\n" : "") + `Q: ${q.questionText}\nA: ${answer}`;
          }
        } 
        // Short Answer (Keyword logic)
        else {
          if (isShortAnswerCorrect(selectedAnswers[q.id], q.rightAnswer)) {
            scoreCount++;
          }
        }
      } 
      // MCQ Answer
      else {
        if (selectedAnswers[q.id] === q.rightAnswer) {
          scoreCount++;
        }
      }
    });

    const calculatedPercentage = Math.round((scoreCount / quiz.questions.length) * 100);
    
    // PAYLOAD SYNCED WITH QuizController.java Map<String, Object> payload
    const resultData = {
      userId: currentUser.id,
      quizId: quiz.id,
      courseId: Number(courseId), // Ensure this is a number
      score: calculatedPercentage,
      longAnswerText: longAnswerContent, // This MUST match the key in Java
    };

    QuizService.submitResult(resultData)
  .then(() => {
    setFinalScore(calculatedPercentage);
    setIsFinished(true);
  })
  .catch((err) => {
    console.error("Submission error details:", err.response); // Check this in F12
    if (err.response && err.response.status === 401) {
        alert("Session expired. Please log in again to save your score.");
        // Optional: AuthService.logout(); navigate("/login");
    } else {
        alert("Error saving score. Check console for details.");
    }
  });
  };

  if (loading) return <div className="text-center mt-5">Loading Quiz...</div>;
  if (!quiz) return <div className="text-center mt-5"><h3>No quiz available.</h3></div>;

  return (
    <div className="container mt-4 mb-5">
      {!isFinished ? (
        <>
          <div className="card shadow-lg border-0 mb-4">
            <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
              <h4 className="mb-0">{quiz.title}</h4>
              <div className={`badge ${timeLeft < 60 ? 'bg-danger' : 'bg-warning text-dark'} p-2`}>
                <i className="bi bi-clock-history me-1"></i>
                {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, "0")}
              </div>
            </div>
          </div>

          {quiz.questions.map((q, index) => (
            <div className="card shadow-sm mb-3" key={q.id}>
              <div className="card-body">
                <h5 className="fw-bold">{index + 1}. {q.questionText}</h5>
                <div className="mt-3">
                  {!q.optionA || q.optionA === "" ? (
                    <div className="mt-2">
                      <textarea 
                        className="form-control"
                        placeholder="Type your answer here..."
                        rows="3"
                        onChange={(e) => handleInputChange(q.id, e.target.value)}
                      />
                      <small className="text-muted">
                        {!q.rightAnswer || q.rightAnswer.trim() === "" 
                          ? "This question requires manual grading by the instructor." 
                          : "Keyword-based grading (Case Insensitive)."}
                      </small>
                    </div>
                  ) : (
                    ['A', 'B', 'C', 'D'].map((opt) => (
                      <div className="form-check" key={opt}>
                        <input
                          className="form-check-input"
                          type="radio"
                          name={`question-${q.id}`}
                          id={`q-${q.id}-${opt}`}
                          onChange={() => handleOptionChange(q.id, opt)}
                        />
                        <label className="form-check-label" htmlFor={`q-${q.id}-${opt}`}>
                          {opt}. {q['option' + opt]}
                        </label>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          ))}

          <button 
            className="btn btn-primary btn-lg w-100 mt-3" 
            onClick={calculateAndSubmit}
            disabled={Object.keys(selectedAnswers).length < quiz.questions.length}
          >
            Submit Assessment
          </button>
        </>
      ) : (
        <div className="card shadow border-0 p-5 text-center">
          <div className="mb-4">
            <i className="bi bi-check-circle-fill text-success" style={{fontSize: "4rem"}}></i>
          </div>
          <h2 className="fw-bold">Assessment Completed!</h2>
          <p className="fs-4 mt-2">Initial Auto-Score: <span className="text-primary fw-bold">{finalScore}%</span></p>
          <p className="text-muted">If you answered long-form questions, your final grade will be updated after instructor review.</p>
          <hr className="my-4"/>
          <button className="btn btn-outline-dark px-5" onClick={() => navigate("/dashboard/student")}>
            Back to Dashboard
          </button>
        </div>
      )}
    </div>
  );
};

export default QuizPage;