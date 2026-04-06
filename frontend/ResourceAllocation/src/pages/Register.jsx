import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api";

export default function Register() {
  const [form, setForm] = useState({
    username: "",
    password: "",
    role: "student",
    course: "",
    faculty: "",
  });
  const [courses, setCourses] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const { data } = await api.get("/auth/options");
        setCourses(data.courses || []);
        setFaculties(data.faculties || []);
      } catch {
        setCourses([]);
        setFaculties([]);
      }
    };

    loadOptions();
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const payload = {
        username: form.username,
        password: form.password,
        role: form.role,
      };

      if (form.role === "student" && form.course) {
        payload.course = form.course;
      }
      if (form.role === "faculty" && form.faculty) {
        payload.faculty = form.faculty;
      }

      await register(payload);
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.error || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="page-frame grid min-h-[calc(100vh-3rem)] items-center lg:grid-cols-[0.92fr_1.08fr] lg:gap-8">
        <div className="hidden lg:block">
          <div className="hero-panel p-10">
            <div className="max-w-lg space-y-6">
              <span className="eyebrow">Get started</span>
              <h1 className="display-font text-4xl font-bold leading-tight xl:text-5xl">
                Create the right account for the role you actually need.
              </h1>
              <p className="section-copy text-base leading-7">
                Students get course-linked timetables, faculty see workload and
                classes, and admins manage the entire schedule from one place.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="surface-panel bg-white/10 p-4 text-white backdrop-blur-none">
                  <p className="text-sm font-semibold text-white/90">Student</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.2em] text-white/70">
                    course timetable
                  </p>
                </div>
                <div className="surface-panel bg-white/10 p-4 text-white backdrop-blur-none">
                  <p className="text-sm font-semibold text-white/90">Faculty</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.2em] text-white/70">
                    workload overview
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-xl">
          <div className="surface-panel surface-panel--strong p-6 sm:p-8">
            <div className="mb-8 space-y-3 text-center">
              <span className="eyebrow bg-[rgba(15,155,114,0.1)] text-[#0f9b72] border-transparent">
                New account
              </span>
              <h1 className="display-font text-3xl font-bold text-slate-900">
                Build your AllocateEdu profile
              </h1>
              <p className="muted-copy text-sm leading-6">
                Pick a role and connect the right course or faculty record.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Username
                  </label>
                  <input
                    type="text"
                    name="username"
                    required
                    value={form.username}
                    onChange={handleChange}
                    className="input-shell"
                    placeholder="Choose a username"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    required
                    value={form.password}
                    onChange={handleChange}
                    className="input-shell"
                    placeholder="Create a password"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Role
                  </label>
                  <select
                    name="role"
                    value={form.role}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        role: e.target.value,
                        course: "",
                        faculty: "",
                      })
                    }
                    className="input-shell"
                  >
                    <option value="student">Student</option>
                    <option value="faculty">Faculty</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>

              {form.role === "student" && (
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Course
                  </label>
                  <select
                    name="course"
                    required
                    value={form.course}
                    onChange={handleChange}
                    className="input-shell"
                  >
                    <option value="">Select course</option>
                    {courses.map((course) => (
                      <option key={course._id} value={course._id}>
                        {course.name}
                        {course.semester ? ` (Sem ${course.semester})` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {form.role === "faculty" && (
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Faculty Profile
                  </label>
                  <select
                    name="faculty"
                    required
                    value={form.faculty}
                    onChange={handleChange}
                    className="input-shell"
                  >
                    <option value="">Select faculty profile</option>
                    {faculties.map((faculty) => (
                      <option key={faculty._id} value={faculty._id}>
                        {faculty.name}
                        {faculty.department ? ` (${faculty.department})` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              )}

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
                {loading ? "Creating…" : "Create account"}
              </button>
            </form>

            <div className="mt-6 rounded-2xl bg-slate-50 px-4 py-3 text-center text-sm text-slate-600">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-bold text-[#0f5fd1] hover:text-[#10233f]"
              >
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
