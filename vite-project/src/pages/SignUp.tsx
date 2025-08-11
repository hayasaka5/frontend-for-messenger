import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import styles from "./SignUp.module.scss";
import { RootState, AppDispatch } from "../utils/store";
import { useSelector, useDispatch } from "react-redux";
import { signUp } from "../utils/authSlice"; // ✅ Импортируем signUp

const SignUp = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/home"); // ✅ Если авторизован, перенаправляем на главную
    }
  }, [isAuthenticated, navigate]);
  const animatedText: string[] = [
    "We may or may not keep secrets",
    "We sort of encrypt your data",
    "We care... occasionally, maybe",
    "Your info is safe... probably",
    "We read the terms so you won’t",
    "Our AI is totally under control",
    "We take privacy very lightly",
    "Your chats might be public soon",
    "Security is a strong maybe here",
    "You agreed, you just forgot it",
  ];
  
  

  const [currentTextIndex, setCurrentTextIndex] = useState<number>(0);
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [name, setName] = useState<string>("");

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(signUp({ name, email, password }));
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTextIndex((prevIndex) => (prevIndex + 1) % animatedText.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const textVariants = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  };

  return (
    <div className={styles.signup}>
      <div className={styles.left}>
        <div className={styles.logo}>Messenger</div>
        <div className={styles.bigTextLeft}>Welcome back</div>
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
        <span className={styles.bigText}>Sign up</span>
        <form onSubmit={handleSignUp}>
          <input type="text" placeholder="Username" value={name} onChange={(e) => setName(e.target.value)} />
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <div className={styles.redirect}>
            <Link to="/">Sign in</Link>
            <Link to="/forgot-password">Forgot password</Link>
          </div>
          <button className={styles.button}>Sign up</button>
        </form>
      </div>
    </div>
  );
};

export default SignUp;
