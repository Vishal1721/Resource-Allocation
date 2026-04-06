import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navItems = {
  admin: [
    { to: "/admin/dashboard", label: "Dashboard" },
    { to: "/admin/faculty", label: "Faculty" },
    { to: "/admin/subjects", label: "Subjects" },
    { to: "/admin/courses", label: "Courses" },
    { to: "/admin/rooms", label: "Rooms" },
    { to: "/admin/timeslots", label: "Time Slots" },
    { to: "/admin/timetable", label: "Timetable" },
    { to: "/admin/reports", label: "Reports" },
  ],
  faculty: [
    { to: "/faculty/dashboard", label: "My Timetable" },
    { to: "/faculty/workload", label: "Workload" },
  ],
  student: [{ to: "/student/dashboard", label: "My Timetable" }],
};

export default function Navbar() {
  const { role, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!isAuthenticated) return null;

  const items = navItems[role] || [];
  const homeByRole = {
    admin: "/admin/dashboard",
    faculty: "/faculty/dashboard",
    student: "/student/dashboard",
  };

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    navigate("/login");
  };

  const isActive = (to) => location.pathname === to;

  return (
    <nav className="sticky top-0 z-50 border-b border-white/60 bg-white/75 backdrop-blur-xl shadow-[0_12px_30px_rgba(16,35,63,0.06)]">
      <div className="page-frame px-4 sm:px-6 lg:px-8">
        <div className="flex h-18 items-center justify-between gap-4 py-3">
          <div className="flex items-center gap-3">
            <Link
              to={homeByRole[role] || "/login"}
              className="flex items-center gap-3 rounded-full bg-[#10233f] px-4 py-2 text-white shadow-[0_12px_30px_rgba(16,35,63,0.18)]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/12 text-sm font-extrabold">
                AE
              </span>
              <span className="leading-tight">
                <span className="block text-sm font-extrabold tracking-wide">
                  AllocateEdu
                </span>
                <span className="block text-[11px] uppercase tracking-[0.24em] text-white/65">
                  Resource planning
                </span>
              </span>
            </Link>
            <div className="hidden md:flex gap-2">
              {items.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`nav-link ${isActive(item.to) ? "nav-link--active" : ""}`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="pill pill--neutral hidden sm:inline-flex">
              <span className="stat-dot bg-emerald-500" />
              {role || "guest"}
            </span>
            <button
              type="button"
              className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50 md:hidden"
              onClick={() => setMobileOpen((open) => !open)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation"
            >
              Menu
            </button>
            <button
              onClick={handleLogout}
              className="button-danger hidden sm:inline-flex"
            >
              Logout
            </button>
          </div>
        </div>
        {mobileOpen && (
          <div className="md:hidden pb-4">
            <div className="surface-panel p-3">
              <div className="flex flex-col gap-2">
                {items.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`nav-link ${isActive(item.to) ? "nav-link--active" : ""}`}
                  >
                    {item.label}
                  </Link>
                ))}
                <button onClick={handleLogout} className="button-danger w-full">
                  Logout
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
