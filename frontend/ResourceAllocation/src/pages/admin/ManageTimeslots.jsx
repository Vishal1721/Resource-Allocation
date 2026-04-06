import { useState, useEffect } from "react";
import api from "../../api";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export default function ManageTimeslots() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    day: "Monday",
    start_time: "",
    end_time: "",
  });
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    setLoading(true);
    const { data } = await api.get("/timeslots");
    setItems(data);
    setLoading(false);
  };

  useEffect(() => {
    fetch();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editId) {
      await api.put(`/timeslots/${editId}`, form);
    } else {
      await api.post("/timeslots", form);
    }
    setForm({ day: "Monday", start_time: "", end_time: "" });
    setEditId(null);
    fetch();
  };

  const startEdit = (item) => {
    setEditId(item._id);
    setForm({
      day: item.day,
      start_time: item.start_time,
      end_time: item.end_time,
    });
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this timeslot?")) return;
    await api.delete(`/timeslots/${id}`);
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
            Manage time slots
          </h1>
          <p className="section-copy max-w-2xl text-sm leading-6 sm:text-base">
            Define the schedule blocks available for timetable generation.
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
              Day
            </label>
            <select
              required
              value={form.day}
              onChange={(e) => setForm({ ...form, day: e.target.value })}
              className="input-shell"
            >
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Start Time
            </label>
            <input
              type="time"
              required
              value={form.start_time}
              onChange={(e) => setForm({ ...form, start_time: e.target.value })}
              className="input-shell"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              End Time
            </label>
            <input
              type="time"
              required
              value={form.end_time}
              onChange={(e) => setForm({ ...form, end_time: e.target.value })}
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
                setForm({ day: "Monday", start_time: "", end_time: "" });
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
                Day
              </th>
              <th className="px-6 py-3 text-left font-semibold text-slate-500">
                Start Time
              </th>
              <th className="px-6 py-3 text-left font-semibold text-slate-500">
                End Time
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
                  colSpan={4}
                  className="px-6 py-8 text-center text-slate-400"
                >
                  Loading…
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-6 py-8 text-center text-slate-400"
                >
                  No timeslots found
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item._id} className="hover:bg-slate-50/80">
                  <td className="px-6 py-3 font-medium text-slate-900">
                    {item.day}
                  </td>
                  <td className="px-6 py-3 text-slate-600">
                    {item.start_time}
                  </td>
                  <td className="px-6 py-3 text-slate-600">{item.end_time}</td>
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
