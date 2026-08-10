import React, { useState } from "react";
import styles from "../css/login.module.css";
import axios from "axios";
import { useNavigate } from "react-router";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function Login() {
  const [email, setEmail] = useState("");
  const [fullname, setFullname] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1); // 1 = login, 2 = otp
  const navigate = useNavigate();
  const [loading, setloading] = useState(false);

  // Handle Login (step 1)
  const handleLogin = async (e) => {
    e.preventDefault();
    // Basic client-side validation
    if (!fullname || !fullname.trim()) {
      toast.error("Please enter your full name.", { position: "top-right", autoClose: 3000 });
      return;
    }
    if (!email || !email.trim()) {
      toast.error("Please enter your college email address.", { position: "top-right", autoClose: 3000 });
      return;
    }
    // enforce institutional email domain
    const domain = email.split('@')[1] || '';
    if (domain.toLowerCase() !== 'akgec.ac.in') {
      toast.error("Use your institutional email (must end with @akgec.ac.in).", { position: "top-right", autoClose: 3000 });
      return;
    }

    try {
      setloading(true);
      const response = await axios.post(
        "http://localhost:5000/api/login/register",
        {
          email: email,
          name: fullname, // backend expects name
        },
        { withCredentials: true }
      );

      // Assume success if 2xx
      toast.success("OTP dispatched to your college email.", { position: "top-right", autoClose: 3000 });
      localStorage.setItem("userEmail", email);
      localStorage.setItem("userName", fullname);
      setStep(2); // move to OTP step
    } catch (error) {
      console.error("Login Error:", error);
      // Network / server errors
      if (!error.response) {
        toast.error("Server connection failed. Please try again.", { position: "top-right", autoClose: 3000 });
      } else {
        const status = error.response.status;
        const msg = error.response.data?.message || error.response.data?.error || '';
        if (status === 400) {
          toast.error(msg || "Invalid request. Please check your inputs.", { position: "top-right", autoClose: 3000 });
        } else if (status === 422) {
          toast.error(msg || "Invalid or non-institutional college email.", { position: "top-right", autoClose: 3000 });
        } else {
          toast.error(msg || "Server error. Please try again.", { position: "top-right", autoClose: 3000 });
        }
      }
    } finally {
      setloading(false);
    }
  };

  // Handle OTP Verification (step 2)
  const handleOtp = async (e) => {
    e.preventDefault();
    if (!otp || !otp.trim()) {
      toast.error("Please enter the OTP sent to your email.", { position: "top-right", autoClose: 3000 });
      return;
    }

    try {
      setloading(true);
      const response = await axios.post(
        "http://localhost:5000/api/login/verify",
        {
          otp: otp,
        },
        { withCredentials: true }
      );

      toast.success("OTP verified — starting the test.", { position: "top-right", autoClose: 3000 });
      console.log("OTP Verification Response:", response.data);
      // ✅ Now user is authenticated, redirect
      navigate("/quizlanding");
    } catch (error) {
      console.error("OTP Verification Error:", error);
      if (!error.response) {
        toast.error("Server connection failed. Please try again.", { position: "top-right", autoClose: 3000 });
      } else {
        const status = error.response.status;
        const msg = error.response.data?.message || error.response.data?.error || '';
        if (status === 401) {
          toast.error(msg || "Incorrect or expired OTP. Please request a new one.", { position: "top-right", autoClose: 3000 });
        } else if (status === 410) {
          toast.error(msg || "OTP expired. Please request a new OTP.", { position: "top-right", autoClose: 3000 });
        } else {
          toast.error(msg || "OTP verification failed. Please try again.", { position: "top-right", autoClose: 3000 });
        }
      }
    } finally {
      setloading(false);
    }
  };

  return (
    <div className={styles.login}>
      <div className={styles.innerdiv}>
        <div className={styles.headerGroup}>
          <div className={styles.badge}>MLCOE Assessment Portal</div>
          <h3>The Turing Test 2026</h3>
          <span className={styles.subhead}>
            {step === 1 ? "Enter your credentials to begin" : `OTP sent to ${email}`}
          </span>
        </div>

        {step === 1 && (
          <form onSubmit={handleLogin}>
            <div className={styles.email}>
  <label htmlFor="fullname" className={styles.label}>Full Name</label>
  <input
    type="text"
    value={fullname}
    className={styles.input1}
    placeholder="E.g. Rahul Kumar"
    onChange={(e) => setFullname(e.target.value)}
    required
  />
</div>

<div className={styles.email}>
  <label htmlFor="email" className={styles.label}>College Email Address</label>
  <input
    type="email"
    value={email}
    className={styles.input1}
    placeholder="E.g. rahul2512345@akgec.ac.in"
    onChange={(e) => setEmail(e.target.value)}
    required
  />
</div>

            <button type="submit" className={styles.login1} disabled={loading}>
              {loading ? "Sending OTP..." : "Send Verification OTP"}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleOtp}>
            <div className={styles.email}>
              <label htmlFor="otp">One-Time Password (OTP)</label>
              <input
                type="text"
                value={otp}
                className={styles.input1}
                placeholder="Enter 4-digit OTP"
                maxLength={6}
                onChange={(e) => setOtp(e.target.value)}
                required
              />
            </div>

            <div className={styles.stepActions}>
              <button type="submit" className={styles.login1} disabled={loading}>
                {loading ? "Verifying..." : "Verify OTP & Start Test"}
              </button>
              <button
                type="button"
                className={styles.backBtn}
                onClick={() => setStep(1)}
              >
                ← Back to Login
              </button>
            </div>
          </form>
        )}
        {/* Toast container for notifications */}
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover theme="light" />
      </div>
    </div>
  );
}

export default Login;