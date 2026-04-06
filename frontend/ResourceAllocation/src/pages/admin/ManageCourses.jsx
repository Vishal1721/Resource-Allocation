import { useState, useEffect } from "react";
import api from "../../api";

export default function ManageCourses() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ name: "", semester: "" });
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    setLoading(true);
    const { data } = await api.get("/courses");
    setItems(data);
    setLoading(false);
  };

  useEffect(() => {
    fetch();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, semester: Number(form.semester) };
    if (editId) {
      await api.put(`/courses/${editId}`, payload);
    } else {
      await api.post("/courses", payload);
    }
    setForm({ name: "", semester: "" });
    setEditId(null);
    fetch();
  };

  const startEdit = (item) => {
    setEditId(item._id);
    setForm({ name: item.name, semester: item.semester || "" });
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this course?")) return;
    await api.delete(`/courses/${id}`);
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
            Manage courses
          </h1>
          <p className="section-copy max-w-2xl text-sm leading-6 sm:text-base">
            Define the course catalog that drives timetables and student access.
          </p>
        </div>
      </section>

      <form
        onSubmit={handleSubmit}
        className="surface-panel surface-panel--strong p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Course Name
            </label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-shell"
              placeholder="e.g. B.Tech CSE"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Semester
            </label>
            <input
              type="number"
              min={1}
              max={12}
              required
              value={form.semester}
              onChange={(e) => setForm({ ...form, semester: e.target.value })}
              className="input-shell"
              placeholder="e.g. 5"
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
                setForm({ name: "", semester: "" });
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
                Course Name
              </th>
              <th className="px-6 py-3 text-left font-semibold text-slate-500">
                Semester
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
                  colSpan={3}
                  className="px-6 py-8 text-center text-slate-400"
                >
                  Loading…
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td
                  colSpan={3}
                  className="px-6 py-8 text-center text-slate-400"
                >
                  No courses found
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item._id} className="hover:bg-slate-50/80">
                  <td className="px-6 py-3 font-medium text-slate-900">
                    {item.name}
                  </td>
                  <td className="px-6 py-3 text-slate-600">{item.semester}</td>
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
