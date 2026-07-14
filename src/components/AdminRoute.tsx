import { Navigate } from "react-router-dom";
import LoginPage from "../pages/LoginPage";
import { useDemoSession } from "../utils/auth";

export default function AdminRoute({ children }: { children: React.ReactNode }) {
  const { session, ready } = useDemoSession();

  if (!ready) return null;

  if (!session) {
    return <LoginPage adminOnly />;
  }

  if (session.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
}
