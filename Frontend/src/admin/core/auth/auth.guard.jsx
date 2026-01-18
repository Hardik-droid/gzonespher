import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { AuthService } from "@admin/core/auth/auth.service.js";

export default function AuthGuard() {
  const [isChecking, setIsChecking] = React.useState(true);
  const [isAuthorized, setIsAuthorized] = React.useState(false);
  const loc = useLocation();

  React.useEffect(() => {
    try {
      const me = AuthService.me();
      const authorized = me && me.role === "admin";
      setIsAuthorized(authorized);
    } catch (error) {
      console.error("Auth check error:", error);
      setIsAuthorized(false);
    } finally {
      setIsChecking(false);
    }
  }, []);

  // Show loading state briefly to prevent flash
  if (isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthorized) {
    return <Navigate to="/admin/login" replace state={{ from: loc }} />;
  }

  return <Outlet />;
}
