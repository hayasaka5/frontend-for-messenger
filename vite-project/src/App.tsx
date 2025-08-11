import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import ProtectedRoute from "./utils/ProtectedRoute";
import Home from "./pages/Home";
import Settings from "./pages/Settings";
import { WebSocketProvider } from "./utils/WebSocketProvider";
import ProtectedLayout from "./utils/ProtectedLayout";
import ForgotPassword from "./pages/ForgotPassword";
function App() {
  return (
    <Router>
      <Routes>
        {/* Публичные маршруты */}
        <Route path="/" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Защищённые маршруты */}
        <Route element={<ProtectedRoute />}>
          <Route
            element={
              <WebSocketProvider>
                <ProtectedLayout />
              </WebSocketProvider>
            }
          >
            <Route path="/home" element={<Home />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
