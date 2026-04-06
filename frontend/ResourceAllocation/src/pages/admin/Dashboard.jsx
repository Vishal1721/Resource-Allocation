import { useState, useEffect } from "react";
import api from "../../api";

const stats = [
  {
    key: "faculty",
    label: "Faculty",
    endpoint: "/faculties",
    color: "bg-blue-500",
  },
  {
    key: "subjects",
    label: "Subjects",
    endpoint: "/subjects",
    color: "bg-emerald-500",
  },
  {
    key: "courses",
    label: "Courses",
    endpoint: "/courses",
    color: "bg-amber-500",
  },
  { key: "rooms", label: "Rooms", endpoint: "/rooms", color: "bg-purple-500" },
  {
    key: "timeslots",
    label: "Time Slots",
    endpoint: "/timeslots",
    color: "bg-pink-500",
  },
  {
    key: "users",
    label: "Users",
    endpoint: "/users",
    color: "bg-slate-600",
  },
];

export default function AdminDashboard() {
  const [counts, setCounts] = useState({});
  const [users, setUsers] = useState([]);

  useEffect(() => {
    stats.forEach(async (s) => {
      try {
        const res = await api.get(s.endpoint);
        setCounts((prev) => ({ ...prev, [s.key]: res.data.length }));
        if (s.key === "users") {
          setUsers(res.data);
        }
      } catch {
        /* ignore */
      }
    });
  }, []);

  const admins = users.filter((u) => u.role === "admin");
  const facultyUsers = users.filter((u) => u.role === "faculty");
  const studentUsers = users.filter((u) => u.role === "student");

  return (
    <div className="space-y-6">
      <section className="hero-panel p-6 sm:p-8 lg:p-10">
        <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
          <div className="space-y-4">
            <span className="eyebrow">Admin dashboard</span>
            <h1 className="display-font text-3xl font-bold leading-tight sm:text-4xl">
              Keep every allocation decision visible at a glance.
            </h1>
            <p className="section-copy max-w-2xl text-sm leading-6 sm:text-base">
              Track master data, balance workloads, and review the people behind
              the timetable before you publish changes.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <div className="surface-panel bg-white/10 p-4 text-white backdrop-blur-none">
              <p className="text-sm font-semibold text-white/85">
                Live database
              </p>
              <p className="mt-1 text-xs uppercase tracking-[0.2em] text-white/65">
                Current counts and users
              </p>
            </div>
            <div className="surface-panel bg-white/10 p-4 text-white backdrop-blur-none">
              <p className="text-sm font-semibold text-white/85">
                Fast actions
              </p>
              <p className="mt-1 text-xs uppercase tracking-[0.2em] text-white/65">
                Manage data from the nav
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-6">
        {stats.map((s) => (
          <div key={s.key} className="metric-card p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="metric-card__label">{s.label}</p>
                <p className="metric-card__value mt-2 text-slate-900">
                  {counts[s.key] ?? "—"}
                </p>
              </div>
              <div className={`stat-dot ${s.color}`} />
            </div>
          </div>
        ))}
      </section>

      <section className="surface-panel surface-panel--strong p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="section-heading text-slate-900">Quick actions</h2>
            <p className="muted-copy mt-1 text-sm">
              Use the navigation above to manage faculty, subjects, courses,
              rooms, time slots, timetables, and reports.
            </p>
          </div>
          <span className="pill pill--neutral w-fit">Operational overview</span>
        </div>
      </section>

      <section className="surface-panel surface-panel--strong p-6">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="section-heading text-slate-900">
              Real user accounts
            </h2>
            <p className="muted-copy mt-1 text-sm">
              Accounts currently stored in the database.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-3xl border border-slate-200/80 bg-slate-50 p-5 shadow-sm">
            <p className="pill pill--neutral mb-3">Admin</p>
            {admins.length === 0 ? (
              <p className="text-sm text-slate-400">No admin users</p>
            ) : (
              admins.map((user) => (
                <p
                  key={user._id}
                  className="text-sm font-medium text-slate-700"
                >
                  {user.username}
                </p>
              ))
            )}
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-slate-50 p-5 shadow-sm">
            <p className="pill pill--neutral mb-3">Faculty</p>
            {facultyUsers.length === 0 ? (
              <p className="text-sm text-slate-400">No faculty users</p>
            ) : (
              facultyUsers.map((user) => (
                <p
                  key={user._id}
                  className="text-sm font-medium text-slate-700"
                >
                  {user.username}
                  {user.faculty?.name ? ` - ${user.faculty.name}` : ""}
                </p>
              ))
            )}
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-slate-50 p-5 shadow-sm">
            <p className="pill pill--neutral mb-3">Students</p>
            {studentUsers.length === 0 ? (
              <p className="text-sm text-slate-400">No student users</p>
            ) : (
              studentUsers.map((user) => (
                <p
                  key={user._id}
                  className="text-sm font-medium text-slate-700"
                >
                  {user.username}
                  {user.course?.name ? ` - ${user.course.name}` : ""}
                </p>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
