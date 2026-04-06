import { useState, useEffect } from "react";
import api from "../../api";
import { useAuth } from "../../context/AuthContext";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const DAY_ORDER = DAYS.reduce((acc, day, index) => {
  acc[day.toLowerCase()] = index;
  return acc;
}, {});

function normalizeDay(day) {
  if (!day) return "";
  const cleaned = String(day).trim();
  const lower = cleaned.toLowerCase();
  const mapped = DAYS.find((d) => d.toLowerCase() === lower);
  if (mapped) return mapped;
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase();
}

export default function FacultyDashboard() {
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);
  const [workload, setWorkload] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);

      try {
        const tRes = await api.get("/timetable");
        setEntries(Array.isArray(tRes.data) ? tRes.data : []);
      } catch {
        setEntries([]);
      }

      try {
        const wRes = await api.get("/workload");
        setWorkload(wRes.data || null);
      } catch {
        setWorkload(null);
      }

      setLoading(false);
    };
    load();
  }, []);

  const grouped = entries.reduce((acc, entry) => {
    const key = normalizeDay(entry?.timeslot?.day) || "Other";
    if (!acc[key]) acc[key] = [];
    acc[key].push(entry);
    return acc;
  }, {});

  const orderedDays = Object.keys(grouped).sort((a, b) => {
    const aIdx = DAY_ORDER[a.toLowerCase()] ?? Number.MAX_SAFE_INTEGER;
    const bIdx = DAY_ORDER[b.toLowerCase()] ?? Number.MAX_SAFE_INTEGER;
    if (aIdx !== bIdx) return aIdx - bIdx;
    return a.localeCompare(b);
  });

  orderedDays.forEach((day) => {
    grouped[day].sort((a, b) =>
      (a.timeslot?.start_time || "").localeCompare(
        b.timeslot?.start_time || "",
      ),
    );
  });

  if (loading) {
    return (
      <p className="text-center py-16 text-slate-500">
        Loading your timetable…
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <section className="hero-panel p-6 sm:p-8 lg:p-10">
        <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
          <div className="space-y-4">
            <span className="eyebrow">Faculty dashboard</span>
            <h1 className="display-font text-3xl font-bold leading-tight sm:text-4xl">
              Your timetable and teaching load in one place.
            </h1>
            <p className="section-copy max-w-2xl text-sm leading-6 sm:text-base">
              Review teaching sessions, total hours, and linked subjects without
              digging through separate pages.
            </p>
          </div>
          <div className="surface-panel bg-white/10 p-4 text-white backdrop-blur-none">
            <p className="text-sm font-semibold text-white/85">
              {user?.username || "Faculty"}
            </p>
            <p className="mt-1 text-xs uppercase tracking-[0.2em] text-white/65">
              {user?.faculty?.name || "Not linked"}
              {user?.faculty?.department ? ` • ${user.faculty.department}` : ""}
            </p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="metric-card p-5">
          <p className="metric-card__label">Total classes</p>
          <p className="metric-card__value mt-2 text-slate-900">
            {entries.length}
          </p>
        </div>
        <div className="metric-card p-5">
          <p className="metric-card__label">Total hours</p>
          <p className="metric-card__value mt-2 text-slate-900">
            {workload?.totalHours ?? workload?.total_hours ?? "—"}
          </p>
        </div>
        <div className="metric-card p-5">
          <p className="metric-card__label">Subjects</p>
          <p className="metric-card__value mt-2 text-slate-900">
            {workload?.subjects?.length ??
              new Set(entries.map((e) => e.subject?._id).filter(Boolean)).size}
          </p>
        </div>
      </section>

      <section className="surface-panel surface-panel--strong p-6">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="section-heading text-slate-900">My timetable</h2>
            <p className="muted-copy mt-1 text-sm">
              Sessions are grouped by day and sorted by start time.
            </p>
          </div>
          <span className="pill pill--neutral hidden sm:inline-flex">
            {entries.length} sessions
          </span>
        </div>

        {entries.length === 0 ? (
          <div className="empty-state px-6 py-12 text-center text-slate-500">
            No timetable entries assigned yet.
          </div>
        ) : (
          <div className="space-y-4">
            {orderedDays.map(
              (day) =>
                grouped[day]?.length > 0 && (
                  <div
                    key={day}
                    className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm"
                  >
                    <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 sm:px-6">
                      <h3 className="font-bold text-slate-900">{day}</h3>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {grouped[day].map((entry) => (
                        <div
                          key={entry._id}
                          className="flex flex-col gap-3 px-5 py-4 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                        >
                          <div>
                            <p className="font-semibold text-slate-900">
                              {entry.subject?.name || "—"}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              Room: {entry.room?.room_number || "—"} •{" "}
                              {entry.course?.name || ""}
                            </p>
                          </div>
                          <span className="pill pill--neutral w-fit whitespace-nowrap">
                            {entry.timeslot?.start_time} -{" "}
                            {entry.timeslot?.end_time}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ),
            )}
          </div>
        )}
      </section>
    </div>
  );
}
