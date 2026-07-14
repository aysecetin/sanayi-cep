import { Navigate } from "react-router-dom";
import { useDemoSession } from "../utils/auth";

export default function SellerRoute({ children }: { children: React.ReactNode }) {
  const { session, ready } = useDemoSession();

  if (!ready) return null;

  if (!session) {
    return <Navigate to="/giris" replace />;
  }

  if (session.role !== "seller") {
    return <Navigate to="/" replace />;
  }

  return children;
}
