import { Navigate, Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setAuthenticated } from "./authSlice"; // импорт действия из слайса
import { RootState } from "./store"; // импорт типа состояния из store

const ProtectedRoute = () => {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const [loading, setLoading] = useState(true);
  
  const checkAuthentication = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/users/checkAuth", {
        method: "GET",
        credentials: "include", 
      });

   
      dispatch(setAuthenticated(response.status === 200)); 
    } catch (error) {
      console.error("Error with authorisation", error);
      dispatch(setAuthenticated(false)); 
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuthentication();
  }, [dispatch]);

  if (loading) {
    return <div>Loading...</div>;
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/" replace />;
};

export default ProtectedRoute;
