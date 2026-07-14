import { useEffect, useState } from "react";

export type UserRole = "admin" | "seller";

export interface DemoSession {
  name: string;
  role: UserRole;
}

const sessionKey = "otoparca-demo-session";

export function getStoredSession(): DemoSession | null {
  try {
    const raw = localStorage.getItem(sessionKey);
    return raw ? JSON.parse(raw) as DemoSession : null;
  } catch {
    return null;
  }
}

export function setStoredSession(session: DemoSession) {
  localStorage.setItem(sessionKey, JSON.stringify(session));
  window.dispatchEvent(new Event("otoparca-session-change"));
}

export function clearStoredSession() {
  localStorage.removeItem(sessionKey);
  window.dispatchEvent(new Event("otoparca-session-change"));
}

export function useDemoSession() {
  const [session, setSession] = useState<DemoSession | null>(() => getStoredSession());
  const [ready] = useState(true);

  useEffect(() => {
    function syncSession() {
      setSession(getStoredSession());
    }

    window.addEventListener("storage", syncSession);
    window.addEventListener("otoparca-session-change", syncSession);
    return () => {
      window.removeEventListener("storage", syncSession);
      window.removeEventListener("otoparca-session-change", syncSession);
    };
  }, []);

  return { session, ready };
}
