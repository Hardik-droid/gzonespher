import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AuthService } from "../core/auth/auth.service";

export default function Login() {
  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("password");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();
  const loc = useLocation();
  const from = loc.state?.from?.pathname || "/admin";

  // Auto-redirect if already logged in
  React.useEffect(() => {
    const me = AuthService.me();
    if (me && me.role === "admin") {
      nav(from, { replace: true });
    }
  }, [nav, from]);

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);

    // Basic validation
    if (!email || !email.trim()) {
      setErr("Email is required");
      setLoading(false);
      return;
    }

    if (!password || !password.trim()) {
      setErr("Password is required");
      setLoading(false);
      return;
    }

    try {
      await AuthService.login({ email: email.trim(), password });
      nav(from, { replace: true });
    } catch (e) {
      const errorMessage = e?.message || "Invalid email or password";
      setErr(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-6">
      <form
        onSubmit={submit}
        className="w-full max-w-sm bg-white rounded-2xl shadow-xl border border-slate-200 p-8 space-y-6"
      >
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-800">Admin Console</h1>
          <p className="mt-1 text-sm text-slate-500">Sign in to continue</p>
        </div>

        {err && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-2">
            {err}
          </div>
        )}

        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-600">Email</label>
          <input
            type="email"
            className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-600">Password</label>
          <input
            type="password"
            className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium shadow-sm hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 focus:outline-none transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>

        <p className="text-xs text-center text-slate-400 mt-4">
          © {new Date().getFullYear()} GzoneSphere. All rights reserved.
        </p>
      </form>
    </div>
  );
}
