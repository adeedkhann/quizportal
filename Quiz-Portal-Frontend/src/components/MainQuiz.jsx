import axios from "axios";
import React, { useEffect, useState, useRef } from "react";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useNavigate } from "react-router";



const STORAGE_KEY = "quizState_preserve_classnames_v1";
const TIMER_KEY = "quizEndTime_v1";

const MainQuiz = ({handlesend}) => {
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [responses, setResponses] = useState([]);
  const submitRef = useRef(null);
  const navigate=useNavigate();
  const [answeredQuestions, setAnsweredQuestions] = useState(new Set());
  const [markedForReview, setMarkedForReview] = useState(new Set());
  const [visitedQuestions, setVisitedQuestions] = useState(new Set());
  const [notAnswered, setNotAnswered] = useState(new Set());
  const [score, setScore] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [categoryScores, setCategoryScores] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(60 * 60); // default 1 hour
   const userName = localStorage.getItem("userName");
  const userEmail = localStorage.getItem("userEmail");

  
  const totalQuestions = 50;
  const getOptionEntries = (q) => {
    if (!q) return [];
    const opts = q.options;
    if (Array.isArray(opts)) {
      return opts.map((v, i) => [String.fromCharCode(65 + i), String(v)]);
    } else if (opts && typeof opts === "object") {
      return Object.entries(opts).map(([k, v]) => [String(k), String(v)]);
    }
    return [];
  };

  
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const p = JSON.parse(saved);
        setQuestions(p.questions || []);
        setCurrentQuestion(p.currentQuestion || 0);
        setResponses(p.responses || new Array((p.questions || []).length).fill(null));
        setAnsweredQuestions(new Set(p.answeredQuestions || []));
        setMarkedForReview(new Set(p.markedForReview || []));
        setVisitedQuestions(new Set(p.visitedQuestions || []));
        setNotAnswered(new Set(p.notAnswered || []));
        setScore(p.score || 0);
        setSubmitted(!!p.submitted);
        setCategoryScores(p.categoryScores || {});
        // do not return here if you want to still fetch fresh data; but we assume saved is good
        return;
      } catch (err) {
        // if parse fails, fall back to fetch
        console.warn("Failed to parse saved quiz state, fetching fresh:", err);
      }
    }

    const fetchData = async () => {
  try {
    const response = await axios.get("http://localhost:5000/api/mcqs/getques");
    console.log("Fetched questions:", response.data);
    const qs = response.data || [];
    setQuestions(qs);
    setResponses(new Array(qs.length).fill(null));
  } catch (error) {
    console.error("Error fetching questions:", error);
  }
};

    fetchData();
  }, []);

  // ---------- persist to localStorage ----------
  useEffect(() => {
  if (!questions || questions.length === 0) return;

  // 🚀 Do not persist if quiz is already submitted
  if (submitted) return;

  const payload = {
    questions,
    currentQuestion,
    responses,
    answeredQuestions: Array.from(answeredQuestions),
    markedForReview: Array.from(markedForReview),
    visitedQuestions: Array.from(visitedQuestions),
    notAnswered: Array.from(notAnswered),
    score,
    submitted,
    categoryScores,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.warn("Could not save quiz state:", err);
  }
}, [
  questions,
  currentQuestion,
  responses,
  answeredQuestions,
  markedForReview,
  visitedQuestions,
  notAnswered,
  score,
  submitted,
  categoryScores,
]);
  useEffect(() => {
    // mark visited as soon as we land
    setVisitedQuestions((prev) => {
      const ns = new Set(prev);
      ns.add(currentQuestion);
      return ns;
    });
  }, [currentQuestion, responses]);

  // initialize or restore timer end time (persisted across reloads)
  useEffect(() => {
    const restoreOrInitTimer = () => {
      try {
        const raw = localStorage.getItem(TIMER_KEY);
        let end = raw ? parseInt(raw, 10) : null;
        if (!end || Number.isNaN(end)) {
          end = Date.now() + 60 * 60 * 1000; // 1 hour from now
          localStorage.setItem(TIMER_KEY, String(end));
        }
        const secs = Math.max(0, Math.round((end - Date.now()) / 1000));
        setSecondsLeft(secs);
      } catch (err) {
        console.warn("Timer restore/init failed:", err);
        setSecondsLeft(60 * 60);
      }
    };

    restoreOrInitTimer();
  }, []);

  // Timer tick: update secondsLeft every second and auto-submit when it reaches zero
  useEffect(() => {
    const tick = () => {
      try {
        const raw = localStorage.getItem(TIMER_KEY);
        if (!raw) return;
        const end = parseInt(raw, 10);
        const secs = Math.max(0, Math.round((end - Date.now()) / 1000));
        setSecondsLeft(secs);
            if (secs <= 0 && !submitted) {
              if (submitRef.current && typeof submitRef.current === 'function') {
                submitRef.current(true);
              } else {
                console.warn("Timer reached zero but submit handler is not available yet.");
              }
            }
      } catch (err) {
        console.warn("Timer tick error:", err);
      }
    };

    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [submitted]);

  // ---------- user clicks an option ----------
  const handleSelectOption = (optionKey) => {
    // save selection locally for the current question
    setResponses((prev) => {
      const copy = [...prev];
      // ensure array long enough
      if (copy.length < questions.length) {
        copy.length = questions.length;
      }
      copy[currentQuestion] = optionKey;
      return copy;
    });
    // do not immediately mark as answered; keep same behavior as your original:
    // answeredQuestions is added on Save & Next
  };

  // ---------- Save & Next ----------
  const handleSaveAndNext = () => {
    // mark visited
    setVisitedQuestions((prev) => {
      const ns = new Set(prev);
      ns.add(currentQuestion);
      return ns;
    });

    // if a selection exists for this question -> set answered; else mark notAnswered
    const resp = responses[currentQuestion];
    if (resp !== null && resp !== undefined) {
      setAnsweredQuestions((prev) => {
        const ns = new Set(prev);
        ns.add(currentQuestion);
        return ns;
      });
      setNotAnswered((prev) => {
        const ns = new Set(prev);
        ns.delete(currentQuestion);
        return ns;
      });
    } else {
      setNotAnswered((prev) => {
        const ns = new Set(prev);
        ns.add(currentQuestion);
        return ns;
      });
      setAnsweredQuestions((prev) => {
        const ns = new Set(prev);
        ns.delete(currentQuestion);
        return ns;
      });
    }

    // move next
    setCurrentQuestion((prev) => (questions.length ? (prev + 1) % questions.length : prev));
  };

  // ---------- Mark for Review & Next ----------
  const handleMarkForReview = () => {
    setMarkedForReview((prev) => {
      const ns = new Set(prev);
      ns.add(currentQuestion);
      return ns;
    });
    // call save & next behavior (visited/notAnswered logic)
    handleSaveAndNext();
  };

  // ---------- Clear Response ----------
  const handleClearResponse = () => {
    setResponses((prev) => {
      const copy = [...prev];
      copy[currentQuestion] = null;
      return copy;
    });

    setVisitedQuestions((prev) => {
      const ns = new Set(prev);
      ns.add(currentQuestion);
      return ns;
    });

    setAnsweredQuestions((prev) => {
      const ns = new Set(prev);
      ns.delete(currentQuestion);
      return ns;
    });

    setNotAnswered((prev) => {
      const ns = new Set(prev);
      ns.add(currentQuestion);
      return ns;
    });
  };

  // ---------- Submit (compute total + category-wise) ----------
 // ---------- Submit (compute total + category-wise) ----------
const handleSubmit = async (autoSubmit = false) => {
  // notify user if this is an automatic submission due to timer
  if (autoSubmit) {
    try {
      toast.info("Time's up — submitting your quiz now.", { position: "top-right", autoClose: 3000 });
    } catch (e) {
      console.warn('Toast failed:', e);
    }
  }

  handlesend(answeredQuestions.size, markedForReview.size, visitedQuestions.size, notAnswered.size);

  let total = 0;
  const catMap = {};
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const respKey = responses[i];
    if (respKey == null) continue;

    const entries = getOptionEntries(q);
    const found = entries.find(([k]) => String(k) === String(respKey));
    const respValue = found ? found[1] : respKey;

    if (q && q.answer != null) {
      if (String(q.answer) === String(respKey) || String(q.answer) === String(respValue)) {
        total++;
        const cat = q.category || q.domain || "Uncategorized";
        catMap[cat] = (catMap[cat] || 0) + 1;
      }
    }
  }

  setScore(total);
  setCategoryScores(catMap);
  setSubmitted(true);

  // ✅ Prepare payload for backend
  const payload = {
    name: userName,
    email: userEmail,
    score: total,
    codingScore: catMap["Programming"] || 0,
    aptScore: catMap["Aptitude"] || 0,
    webScore: catMap["Web Development"] || 0,
    mathsScore: catMap["Maths"] || 0,
  };

    try {
      // ✅ Save result to backend
      await axios.post("http://localhost:5000/api/results/results", payload);
      // show success toast
      try { toast.success("Results saved — redirecting to summary.", { position: "top-right", autoClose: 3000 }); } catch(err){ console.warn('Toast failed', err); }

      // ✅ Clear quiz state from localStorage
      localStorage.removeItem(STORAGE_KEY);
      // ✅ Clear persisted timer
      try { localStorage.removeItem(TIMER_KEY); } catch(err){ console.warn(err); }

      // small delay so toast can show briefly before navigation
      setTimeout(() => navigate("/preresult"), 600);
    } catch (err) {
      console.error("Error saving result:", err);
      try { toast.error("Failed to save results. Please try again.", { position: "top-right", autoClose: 4000 }); } catch(error){ console.warn('Toast failed', error); }
    }
};

// keep a live reference to submit so timer effect can call it without deps
submitRef.current = handleSubmit;
 

  // ---------- guard while fetching ----------
  if (questions.length === 0) {
    return <h3>Loading questions...</h3>;
  }

  // current question data
  const currentQ = questions[currentQuestion] || {};
  const optionEntries = getOptionEntries(currentQ);

  const formatSeconds = (s) => {
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    if (hrs > 0) {
      return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  return (
    <div className="quiz-container">
      <div className="main-content">
        <div className="content-area">
          <div className="header3">
          <h2 className="quiz-title">THE TURING TEST 26</h2>
          <div className="timer">Time Left: {formatSeconds(secondsLeft)}</div>
        </div>

        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{
              width: `${(answeredQuestions.size / totalQuestions) * 100}%`,
            }}
          ></div>
        </div>
        <div className="question-region">
          <h3 className="questions">
            Question {currentQuestion + 1} of {totalQuestions}
          </h3>
          <p className="question-text">{currentQ.question}</p>

          <div className="options-list">
          {optionEntries.length > 0 ? (
            optionEntries.map(([key, value]) => (
              <div
                key={key}
                className={`option ${responses[currentQuestion] === key ? "selected" : ""}`}
                onClick={() => handleSelectOption(key)}
              >
                <span className="option-label">{key}</span>
                {value}
              </div>
            ))
          ) : (
            <div className="option">
              <span className="option-label">-</span>
              No options available
            </div>
          )}
          </div>
        </div>
        </div>

        <div className="action-buttons">
          <button className="save-next-btn" onClick={handleSaveAndNext}>
            Save & Next
          </button>
          <button className="clear-btn" onClick={handleClearResponse}>
            Clear Response
          </button>
          <button className="mark-review-btn" onClick={handleMarkForReview}>
            Mark for Review & Next
          </button>
          <button className="submit-btn1" onClick={() => handleSubmit(false)}>
            Submit Quiz
          </button>
        </div>

        {/* results after submit */}
        {submitted && (
          <div className="results" style={{ marginTop: 12 }}>
            <h3>Quiz Results</h3>
            <p>
              Total Score: {score} / {questions.length}
            </p>
            <h4>Category-wise Score:</h4>
           <ul>
              {Object.keys(categoryScores).length === 0 ? (
                <li>No category scores (no correct answers)</li>
              ) : (
                Object.entries(categoryScores).map(([cat, val]) => (
                  <li key={cat}>
                    {cat}: {val}
                  </li>
                ))
              )}
            </ul> 
          </div>
        )}
      </div>

      <div className="sidebar">
        <div className="palette">
          <h4>Question Palette</h4>
          <div className="question-grid">
            {Array.from({ length: totalQuestions }, (_, i) => (
              <div
                key={i}
                className={`question-number ${answeredQuestions.has(i) ? "answered" : ""} ${
                  markedForReview.has(i) ? "marked" : ""
                } ${notAnswered.has(i) ? "not-answered" : ""}`}
                onClick={() => {
                  setVisitedQuestions((prev) => {
                    const ns = new Set(prev);
                    ns.add(i);
                    return ns;
                  });
                  // only set index if it's within available questions; otherwise it will show blank
                  setCurrentQuestion(i);
                }}
                title={
                  answeredQuestions.has(i)
                    ? "Answered"
                    : markedForReview.has(i)
                    ? "Marked for Review"
                    : notAnswered.has(i)
                    ? "Not Answered"
                    : "Not Visited"
                }
              >
                {i + 1}
              </div>
            ))}
          </div>
        </div>

        <div className="summary">
          <h4>Summary</h4>
          <div className="summary-grid">
            <div className="summary-item answered-summary">
              <strong>Answered</strong>
              <span>{answeredQuestions.size}</span>
            </div>
            <div className="summary-item not-answered-summary">
              <strong>Not Answered</strong>
              <span>{notAnswered.size}</span>
            </div>
            <div className="summary-item marked-summary">
              <strong>Marked</strong>
              <span>{markedForReview.size}</span>
            </div>
            <div className="summary-item not-visited-summary">
              <strong>Not Visited</strong>
              <span>{totalQuestions - visitedQuestions.size}</span>
            </div>
          </div>
        </div>
      </div>
      {/* Toast container for submission notifications */}
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover theme="light" />
    </div>
  );
};

export default MainQuiz;
