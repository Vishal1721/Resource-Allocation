import { useState, useEffect } from "react";
import api from "../../api";

export default function ManageSubjects() {
  const [items, setItems] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({
    name: "",
    code: "",
    faculty: "",
    course: "",
    priority: "MEDIUM",
    required_hours: 1,
  });
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    setLoading(true);
    const [s, f, c] = await Promise.all([
      api.get("/subjects"),
      api.get("/faculties"),
      api.get("/courses"),
    ]);
    setItems(s.data);
    setFaculties(f.data);
    setCourses(c.data);
    setLoading(false);
  };

  useEffect(() => {
    fetch();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, required_hours: Number(form.required_hours) };
    if (!payload.faculty) delete payload.faculty;
    if (!payload.course) delete payload.course;
    if (editId) {
      await api.put(`/subjects/${editId}`, payload);
    } else {
      await api.post("/subjects", payload);
    }
    setForm({
      name: "",
      code: "",
      faculty: "",
      course: "",
      priority: "MEDIUM",
      required_hours: 1,
    });
    setEditId(null);
    fetch();
  };

  const startEdit = (item) => {
    setEditId(item._id);
    setForm({
      name: item.name,
      code: item.code,
      faculty: item.faculty?._id || "",
      course: item.course?._id || "",
      priority: item.priority,
      required_hours: item.required_hours || 1,
    });
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this subject?")) return;
    await api.delete(`/subjects/${id}`);
    fetch();
  };

  const inputCls =
    "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none";

  return (
    <div className="space-y-6">
      <section className="hero-panel p-6 sm:p-8">
        <div className="space-y-3">
          <span className="eyebrow">Master data</span>
          <h1 className="display-font text-3xl font-bold sm:text-4xl">
            Manage subjects
          </h1>
          <p className="section-copy max-w-2xl text-sm leading-6 sm:text-base">
            Organize subjects, faculty links, and priority rules used by the
            scheduler.
          </p>
        </div>
      </section>

      <form
        onSubmit={handleSubmit}
        className="surface-panel surface-panel--strong p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Name
            </label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-shell"
              placeholder="Subject name"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Code
            </label>
            <input
              required
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              className="input-shell"
              placeholder="e.g. CS301"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Faculty
            </label>
            <select
              value={form.faculty}
              onChange={(e) => setForm({ ...form, faculty: e.target.value })}
              className="input-shell"
            >
              <option value="">— Select —</option>
              {faculties.map((f) => (
                <option key={f._id} value={f._id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Course
            </label>
            <select
              value={form.course}
              onChange={(e) => setForm({ ...form, course: e.target.value })}
              className="input-shell"
            >
              <option value="">— Select —</option>
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Priority
            </label>
            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              className="input-shell"
            >
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Required Hours
            </label>
            <input
              type="number"
              min={1}
              step={1}
              value={form.required_hours}
              onChange={(e) =>
                setForm({ ...form, required_hours: e.target.value })
              }
              className="input-shell"
            />
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <button type="submit" className="button-primary">
            {editId ? "Update" : "Add"}
          </button>
          {editId && (
            <button
              type="button"
              onClick={() => {
                setEditId(null);
                setForm({
                  name: "",
                  code: "",
                  faculty: "",
                  course: "",
                  priority: "MEDIUM",
                  required_hours: 1,
                });
              }}
              className="button-secondary"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="table-shell">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left font-semibold text-slate-500">
                Name
              </th>
              <th className="px-6 py-3 text-left font-semibold text-slate-500">
                Code
              </th>
              <th className="px-6 py-3 text-left font-semibold text-slate-500">
                Faculty
              </th>
              <th className="px-6 py-3 text-left font-semibold text-slate-500">
                Priority
              </th>
              <th className="px-6 py-3 text-left font-semibold text-slate-500">
                Hours
              </th>
              <th className="px-6 py-3 text-right font-semibold text-slate-500">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {loading ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-8 text-center text-slate-400"
                >
                  Loading…
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-8 text-center text-slate-400"
                >
                  No subjects found
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item._id} className="hover:bg-slate-50/80">
                  <td className="px-6 py-3 font-medium text-slate-900">
                    {item.name}
                  </td>
                  <td className="px-6 py-3 text-slate-600">{item.code}</td>
                  <td className="px-6 py-3 text-slate-600">
                    {item.faculty?.name || "—"}
                  </td>
                  <td className="px-6 py-3">
                    <span
                      className={`pill ${item.priority === "HIGH" ? "pill--danger" : item.priority === "MEDIUM" ? "pill--warning" : "pill--success"}`}
                    >
                      {item.priority}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-slate-600">
                    {item.required_hours}
                  </td>
                  <td className="px-6 py-3 text-right space-x-2">
                    <button
                      onClick={() => startEdit(item)}
                      className="font-semibold text-[#0f5fd1] hover:text-[#10233f]"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item._id)}
                      className="font-semibold text-[#d94841] hover:text-[#b23a34]"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
