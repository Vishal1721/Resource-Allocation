import { useState, useEffect } from "react";
import api from "../../api";

export default function ManageFaculty() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ name: "", department: "" });
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    setLoading(true);
    const res = await api.get("/faculties");
    setItems(res.data);
    setLoading(false);
  };

  useEffect(() => {
    fetch();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editId) {
      await api.patch(`/faculties/${editId}`, form);
    } else {
      await api.post("/faculties", form);
    }
    setForm({ name: "", department: "" });
    setEditId(null);
    fetch();
  };

  const startEdit = (item) => {
    setEditId(item._id);
    setForm({ name: item.name, department: item.department || "" });
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this faculty member?")) return;
    await api.delete(`/faculties/${id}`);
    fetch();
  };

  return (
    <div className="space-y-6">
      <section className="hero-panel p-6 sm:p-8">
        <div className="space-y-3">
          <span className="eyebrow">Master data</span>
          <h1 className="display-font text-3xl font-bold sm:text-4xl">
            Manage faculty
          </h1>
          <p className="section-copy max-w-2xl text-sm leading-6 sm:text-base">
            Keep faculty records current so workload, subject assignment, and
            timetable generation stay accurate.
          </p>
        </div>
      </section>

      <form
        onSubmit={handleSubmit}
        className="surface-panel surface-panel--strong p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Name
            </label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-shell"
              placeholder="Faculty name"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Department
            </label>
            <input
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="input-shell"
              placeholder="Department"
            />
          </div>
          <div className="flex items-end gap-2">
            <button type="submit" className="button-primary">
              {editId ? "Update" : "Add"}
            </button>
            {editId && (
              <button
                type="button"
                onClick={() => {
                  setEditId(null);
                  setForm({ name: "", department: "" });
                }}
                className="button-secondary"
              >
                Cancel
              </button>
            )}
          </div>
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
                Department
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
                  No faculty found
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item._id} className="hover:bg-slate-50/80">
                  <td className="px-6 py-3 font-medium text-slate-900">
                    {item.name}
                  </td>
                  <td className="px-6 py-3 text-slate-600">
                    {item.department || "—"}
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
