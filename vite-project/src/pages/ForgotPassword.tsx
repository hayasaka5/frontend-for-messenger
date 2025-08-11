import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "../utils/store";
import {
  requestPasswordReset,
  resetPassword,
  clearError,
} from "../utils/authSlice";
import styles from "./SignUp.module.scss";

const ForgotPassword = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const { error } = useSelector((state: RootState) => state.auth);

  const [step, setStep] = useState<"email" | "verify" | "success">("email");

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentTextIndex, setCurrentTextIndex] = useState(0);

  const animatedText: string[] = [
    "We might help you remember...",
    "Passwords come and go",
    "Reset now, panic later",
    "Your secrets are safe-ish",
    "We believe in second chances",
  ];

  useEffect(() => {
    dispatch(clearError());
    const interval = setInterval(() => {
      setCurrentTextIndex((prev) => (prev + 1) % animatedText.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [dispatch]);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const result = await dispatch(requestPasswordReset({ email }));
    setIsSubmitting(false);

    if (requestPasswordReset.fulfilled.match(result)) {
      setStep("verify");
    } else {
      console.warn("Email request failed:", result.payload);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const result = await dispatch(resetPassword({ email, code, newPassword }));
    setIsSubmitting(false);

    if (resetPassword.fulfilled.match(result)) {
      setStep("success");
    } else {
      console.warn("Reset failed:", result.payload);
    }
  };

  const textVariants = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  };

  return (
    <div className={styles.signup}>
      <div className={styles.left}>
        <div className={styles.logo}>Messenger</div>
        <div className={styles.bigTextLeft}>Forgot Password?</div>
        <AnimatePresence mode="wait">
          <motion.h1
            key={currentTextIndex}
            variants={textVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.8, ease: "easeInOut" }}
          >
            {animatedText[currentTextIndex]}
          </motion.h1>
        </AnimatePresence>
        <div className={styles.circle}></div>
      </div>

      <div className={styles.right}>
        <span className={styles.bigText}>Reset Password</span>

        {step === "email" ? (
          <form onSubmit={handleEmailSubmit}>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isSubmitting}
            />
            {error && <div className={styles.error}>{error}</div>}
            <div className={styles.redirect}>
              <Link to="/">Back to sign in</Link>
            </div>
            <button
              type="submit"
              className={styles.button}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Sending..." : "Send Reset Code"}
            </button>
          </form>
        ) : step === "verify" ? (
          <form onSubmit={handleResetSubmit}>
            <input
              type="text"
              placeholder="Enter verification code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
              disabled={isSubmitting}
            />
            <input
              type="password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              disabled={isSubmitting}
            />
            {error && <div className={styles.error}>{error}</div>}
            <button
              type="submit"
              className={styles.button}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Resetting..." : "Reset Password"}
            </button>
          </form>
        ) : (
          <div className={styles.successMessage}>
            <p>Password successfully changed!</p>
            <Link to="/">
              <button className={styles.button}>Go to Login</button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
