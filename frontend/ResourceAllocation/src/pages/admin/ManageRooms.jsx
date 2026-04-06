import { useState, useEffect } from "react";
import api from "../../api";

export default function ManageRooms() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    room_number: "",
    room_type: "classroom",
    capacity: "",
    department: "",
  });
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    setLoading(true);
    const { data } = await api.get("/rooms");
    setItems(data);
    setLoading(false);
  };

  useEffect(() => {
    fetch();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, capacity: Number(form.capacity) };
    if (editId) {
      await api.put(`/rooms/${editId}`, payload);
    } else {
      await api.post("/rooms", payload);
    }
    setForm({
      room_number: "",
      room_type: "classroom",
      capacity: "",
      department: "",
    });
    setEditId(null);
    fetch();
  };

  const startEdit = (item) => {
    setEditId(item._id);
    setForm({
      room_number: item.room_number,
      room_type: item.room_type,
      capacity: item.capacity,
      department: item.department || "",
    });
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this room?")) return;
    await api.delete(`/rooms/${id}`);
    fetch();
  };

  const typeColors = {
    classroom: "bg-blue-100 text-blue-700",
    lab: "bg-purple-100 text-purple-700",
    seminar: "bg-teal-100 text-teal-700",
  };
  const inputCls =
    "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none";

  return (
    <div className="space-y-6">
      <section className="hero-panel p-6 sm:p-8">
        <div className="space-y-3">
          <span className="eyebrow">Master data</span>
          <h1 className="display-font text-3xl font-bold sm:text-4xl">
            Manage rooms
          </h1>
          <p className="section-copy max-w-2xl text-sm leading-6 sm:text-base">
            Keep room inventory, capacity, and department tags accurate for
            allocation and utilization reporting.
          </p>
        </div>
      </section>

      <form
        onSubmit={handleSubmit}
        className="surface-panel surface-panel--strong p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Room Number
            </label>
            <input
              required
              value={form.room_number}
              onChange={(e) =>
                setForm({ ...form, room_number: e.target.value })
              }
              className="input-shell"
              placeholder="e.g. A-101"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Room Type
            </label>
            <select
              required
              value={form.room_type}
              onChange={(e) => setForm({ ...form, room_type: e.target.value })}
              className="input-shell"
            >
              <option value="classroom">Classroom</option>
              <option value="lab">Lab</option>
              <option value="seminar">Seminar</option>
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Capacity
            </label>
            <input
              type="number"
              min={1}
              required
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: e.target.value })}
              className="input-shell"
              placeholder="e.g. 60"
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
              placeholder="e.g. CSE"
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
                  room_number: "",
                  room_type: "classroom",
                  capacity: "",
                  department: "",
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
                Room No.
              </th>
              <th className="px-6 py-3 text-left font-semibold text-slate-500">
                Type
              </th>
              <th className="px-6 py-3 text-left font-semibold text-slate-500">
                Capacity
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
                  colSpan={5}
                  className="px-6 py-8 text-center text-slate-400"
                >
                  Loading…
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-6 py-8 text-center text-slate-400"
                >
                  No rooms found
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item._id} className="hover:bg-slate-50/80">
                  <td className="px-6 py-3 font-medium text-slate-900">
                    {item.room_number}
                  </td>
                  <td className="px-6 py-3">
                    <span
                      className={`pill ${typeColors[item.room_type] || "pill--neutral"}`}
                    >
                      {item.room_type}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-slate-600">{item.capacity}</td>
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
