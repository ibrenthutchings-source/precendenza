"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface SessionInfo {
  email: string;
  name: string;
  role: string;
}

export default function UserBadge() {
  const router = useRouter();
  const [session, setSession] = useState<SessionInfo | null | undefined>(undefined);

  useEffect(() => {
    fetch("/api/session")
      .then((res) => res.json())
      .then(setSession);
  }, []);

  async function handleLogout() {
    await fetch("/api/logout", { method: "POST" });
    setSession(null);
    router.push("/login");
    router.refresh();
  }

  if (session === undefined) return null;

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "flex-end",
        alignItems: "center",
        gap: 12,
        padding: "12px 24px",
        fontSize: 14,
        color: "#555",
      }}
    >
      {session ? (
        <>
          <span>
            Signed in as <strong>{session.name}</strong> ({session.role})
          </span>
          <button
            onClick={handleLogout}
            style={{ padding: "4px 10px", borderRadius: 6, border: "1px solid #ccc", background: "#fff", cursor: "pointer" }}
          >
            Log out
          </button>
        </>
      ) : (
        <a href="/login" style={{ color: "#111" }}>
          Log in
        </a>
      )}
    </div>
  );
}
