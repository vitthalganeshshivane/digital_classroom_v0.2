import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const DASHBOARD_BY_ROLE = {
  hod: "/hod-dash",
  teacher: "/teacher-dash",
  student: "/student-dash",
};

const ProtectedRoute = ({ allowedRoles, children }) => {
  const { token, user } = useAuth();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.userType)) {
    return (
      <Navigate to={DASHBOARD_BY_ROLE[user.userType] || "/login"} replace />
    );
  }

  return children;
};

export default ProtectedRoute;
