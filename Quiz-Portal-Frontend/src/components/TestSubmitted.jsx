import React from "react";
import { useNavigate } from "react-router-dom";
import "../css/TestSubmitted.css";

const TestSubmitted = () => {
  const navigate = useNavigate();

  const handleExit = () => {
    // Clear session and local storage assessment states
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("quizState_preserve_classnames_v1");

    // Route back to home/login page
    navigate("/");
  };

  return (
    <div className="portal-completion-wrapper">
      <div className="portal-completion-card">
        <div className="icon-badge">
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#10b981"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
        </div>

        <h1 className="portal-title">Thank You for Taking The Turing Test 2026!</h1>
        <p className="portal-subtitle">
          Your test responses have been successfully recorded. Good luck!
        </p>

        <div className="notice-box">
          <p>
            The list of selected candidates will be posted on our <strong>Instagram handle</strong> and notified via their <strong>registered email address</strong>.
          </p>
        </div>

        <button className="primary-portal-btn" onClick={handleExit}>
          Exit Portal
        </button>
      </div>
    </div>
  );
};

export default TestSubmitted;