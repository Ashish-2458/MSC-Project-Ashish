"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminLockScreen({ pageTitle }: { pageTitle: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || loading) return;
    setError("");
    setLoading(true);

    try {
      const resp = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setError(data.error || "Incorrect password.");
        setLoading(false);
        return;
      }
      setPassword("");
      router.refresh();
    } catch {
      setError("Network error while verifying password.");
      setLoading(false);
    }
  };

  return (
    <div className="admin-lock-wrap">
      <div className="admin-lock-card">
        <div className="admin-lock-icon" aria-hidden="true">
          🔒
        </div>
        <div className="admin-lock-badge">Admin Only</div>
        <h2>{pageTitle} is Protected</h2>
        <p>
          This section contains private research notes, weekly logs, and thesis planning. Enter the admin password to
          unlock access.
        </p>

        <form className="admin-lock-form" onSubmit={handleSubmit}>
          <div className="admin-input-wrap">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              autoFocus
              disabled={loading}
              placeholder="Enter admin password..."
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="admin-eye-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          {error && <div className="admin-lock-error">{error}</div>}

          <button type="submit" className="admin-unlock-btn" disabled={loading || !password}>
            {loading ? "Verifying..." : "Unlock Admin Access →"}
          </button>
        </form>

        <div className="admin-lock-footer">
          <Link href="/">← Back to Public Overview</Link>
          <Link href="/demo">Open Live Demo →</Link>
        </div>
      </div>
    </div>
  );
}

export function AdminStatusBar({ pageTitle }: { pageTitle: string }) {
  const router = useRouter();
  const [locking, setLocking] = useState(false);

  const handleLock = async () => {
    setLocking(true);
    try {
      await fetch("/api/admin", { method: "DELETE" });
      router.refresh();
    } finally {
      setLocking(false);
    }
  };

  return (
    <div className="admin-bar-wrap">
      <div className="admin-bar">
        <div className="admin-bar-left">
          <span className="admin-bar-dot" aria-hidden="true"></span>
          <span>
            <strong>Admin Mode</strong> · {pageTitle} unlocked
          </span>
        </div>
        <button type="button" className="admin-lock-btn" onClick={handleLock} disabled={locking}>
          {locking ? "Locking..." : "🔒 Lock Admin Pages"}
        </button>
      </div>
    </div>
  );
}
