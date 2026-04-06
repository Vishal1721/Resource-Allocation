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

export default function StudentDashboard() {
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTimetable = async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get("/timetable");
        setEntries(data);
      } catch (err) {
        setError(err.response?.data?.error || "Failed to load timetable");
      } finally {
        setLoading(false);
      }
    };

    fetchTimetable();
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

  return (
    <div className="space-y-6">
      <section className="hero-panel p-6 sm:p-8 lg:p-10">
        <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
          <div className="space-y-4">
            <span className="eyebrow">Student timetable</span>
            <h1 className="display-font text-3xl font-bold leading-tight sm:text-4xl">
              See your week without hunting through the system.
            </h1>
            <p className="section-copy max-w-2xl text-sm leading-6 sm:text-base">
              Your timetable is grouped by day and linked to the course profile
              stored on your account.
            </p>
          </div>
          <div className="surface-panel bg-white/10 p-4 text-white backdrop-blur-none">
            <p className="text-sm font-semibold text-white/85">
              {user?.username || "Student"}
            </p>
            <p className="mt-1 text-xs uppercase tracking-[0.2em] text-white/65">
              {user?.course?.name
                ? `Course ${user.course.name}${user.course.semester ? ` • Sem ${user.course.semester}` : ""}`
                : "Course profile not linked"}
            </p>
          </div>
        </div>
      </section>

      <section className="surface-panel surface-panel--strong p-6">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="section-heading text-slate-900">Timetable</h2>
            <p className="muted-copy mt-1 text-sm">
              All sessions for your enrolled course.
            </p>
          </div>
          <span className="pill pill--neutral hidden sm:inline-flex">
            {entries.length} sessions
          </span>
        </div>

        {loading ? (
          <p className="py-12 text-center text-slate-500">Loading timetable…</p>
        ) : error ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 px-6 py-12 text-center text-red-700">
            {error}
          </div>
        ) : entries.length === 0 ? (
          <div className="empty-state px-6 py-12 text-center text-slate-500">
            No timetable entries for this course.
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
                              Faculty: {entry.faculty?.name || "—"} • Room:{" "}
                              {entry.room?.room_number || "—"}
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
