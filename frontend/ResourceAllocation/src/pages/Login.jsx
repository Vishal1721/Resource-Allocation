import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await login(username, password);
      const role = String(data.role || "").toLowerCase();
      const dest =
        role === "admin"
          ? "/admin/dashboard"
          : role === "faculty"
            ? "/faculty/dashboard"
            : "/student/dashboard";
      navigate(dest);
    } catch (err) {
      setError(err.response?.data?.error || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="page-frame grid min-h-[calc(100vh-3rem)] items-center lg:grid-cols-[1.15fr_0.85fr] lg:gap-8">
        <div className="hero-panel hidden overflow-hidden p-10 lg:block">
          <div className="max-w-xl space-y-6">
            <span className="eyebrow">Allocation dashboard</span>
            <h1 className="display-font text-4xl font-bold leading-tight xl:text-5xl">
              Plan rooms, faculty load, and timetables from one calm interface.
            </h1>
            <p className="section-copy text-base leading-7">
              AllocateEdu keeps scheduling work visible, coordinated, and easy
              to audit for admin, faculty, and students.
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="surface-panel bg-white/10 p-4 text-white backdrop-blur-none">
                <p className="text-2xl font-bold">01</p>
                <p className="text-xs uppercase tracking-[0.2em] text-white/70">
                  Admin view
                </p>
              </div>
              <div className="surface-panel bg-white/10 p-4 text-white backdrop-blur-none">
                <p className="text-2xl font-bold">02</p>
                <p className="text-xs uppercase tracking-[0.2em] text-white/70">
                  Faculty workload
                </p>
              </div>
              <div className="surface-panel bg-white/10 p-4 text-white backdrop-blur-none">
                <p className="text-2xl font-bold">03</p>
                <p className="text-xs uppercase tracking-[0.2em] text-white/70">
                  Student timetable
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-md">
          <div className="auth-card surface-panel surface-panel--strong p-6 sm:p-8">
            <div className="mb-8 space-y-3 text-center">
              <span className="eyebrow bg-[rgba(22,119,255,0.1)] text-[#0f5fd1] border-transparent">
                Welcome back
              </span>
              <h1 className="display-font text-3xl font-bold text-slate-900">
                Sign in to AllocateEdu
              </h1>
              <p className="muted-copy text-sm leading-6">
                Use your account to manage allocations, view timetables, and
                review workload data.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="input-shell"
                  placeholder="Enter username"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-shell"
                  placeholder="Enter password"
                />
              </div>

              {error && (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="button-primary w-full"
              >
                {loading ? "Signing in…" : "Sign in"}
              </button>
            </form>

            <div className="mt-6 rounded-2xl bg-slate-50 px-4 py-3 text-center text-sm text-slate-600">
              Don&apos;t have an account?{" "}
              <Link
                to="/register"
                className="font-bold text-[#0f5fd1] hover:text-[#10233f]"
              >
                Create one
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
