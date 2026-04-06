import { useState, useEffect } from "react";
import api from "../../api";

export default function Reports() {
  const [tab, setTab] = useState("workload");
  const [workload, setWorkload] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchTab = async (t) => {
    setLoading(true);
    try {
      if (t === "workload") {
        const { data } = await api.get("/reports/faculty-workload");
        setWorkload(data);
      } else if (t === "rooms") {
        const { data } = await api.get("/reports/room-utilization");
        setRooms(data);
      } else if (t === "logs") {
        const { data } = await api.get("/reports/audit-logs");
        setLogs(data);
      }
    } catch {
      /* ignore */
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTab(tab);
  }, [tab]);

  const exportReport = async (format) => {
    try {
      const { data } = await api.get(`/reports/timetable/export/${format}`, {
        responseType: "blob",
      });
      const url = URL.createObjectURL(new Blob([data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = `timetable.${format === "pdf" ? "pdf" : "xlsx"}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      /* ignore */
    }
  };

  const tabCls = (t) =>
    `px-4 py-2 text-sm font-medium rounded-lg transition ${tab === t ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
        <div className="flex gap-2">
          <button
            onClick={() => exportReport("pdf")}
            className="bg-red-50 text-red-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-100 transition"
          >
            Export PDF
          </button>
          <button
            onClick={() => exportReport("excel")}
            className="bg-green-50 text-green-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-100 transition"
          >
            Export Excel
          </button>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        <button
          className={tabCls("workload")}
          onClick={() => setTab("workload")}
        >
          Faculty Workload
        </button>
        <button className={tabCls("rooms")} onClick={() => setTab("rooms")}>
          Room Utilization
        </button>
        <button className={tabCls("logs")} onClick={() => setTab("logs")}>
          Audit Logs
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <p className="px-6 py-12 text-center text-gray-400">Loading…</p>
        ) : tab === "workload" ? (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 font-medium text-gray-500">
                  Faculty
                </th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">
                  Department
                </th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">
                  Total Hours
                </th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">
                  Subjects
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {workload.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-8 text-center text-gray-400"
                  >
                    No workload data
                  </td>
                </tr>
              ) : (
                workload.map((w, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-6 py-3 font-medium text-gray-900">
                      {w.faculty?.name || w.facultyName || "—"}
                    </td>
                    <td className="px-6 py-3 text-gray-600">
                      {w.faculty?.department || w.department || "—"}
                    </td>
                    <td className="px-6 py-3 text-gray-600">
                      {w.totalHours ?? w.total_hours ?? "—"}
                    </td>
                    <td className="px-6 py-3 text-gray-600">
                      {w.subjectCount ?? w.subjects?.length ?? "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        ) : tab === "rooms" ? (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 font-medium text-gray-500">
                  Room
                </th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">
                  Type
                </th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">
                  Capacity
                </th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">
                  Utilization
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rooms.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-8 text-center text-gray-400"
                  >
                    No room data
                  </td>
                </tr>
              ) : (
                rooms.map((r, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-6 py-3 font-medium text-gray-900">
                      {r.room?.room_number || r.room_number || "—"}
                    </td>
                    <td className="px-6 py-3 text-gray-600">
                      {r.room?.room_type || r.room_type || "—"}
                    </td>
                    <td className="px-6 py-3 text-gray-600">
                      {r.room?.capacity || r.capacity || "—"}
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-indigo-500 rounded-full"
                            style={{ width: `${r.utilization || 0}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-gray-600">
                          {r.utilization ?? r.totalHours ?? "—"}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 font-medium text-gray-500">
                  Action
                </th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">
                  Entity
                </th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">
                  User
                </th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">
                  Time
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {logs.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-8 text-center text-gray-400"
                  >
                    No audit logs
                  </td>
                </tr>
              ) : (
                logs.map((l, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-6 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium
                      ${
                        l.action === "CREATE"
                          ? "bg-green-100 text-green-700"
                          : l.action === "UPDATE"
                            ? "bg-yellow-100 text-yellow-700"
                            : l.action === "DELETE"
                              ? "bg-red-100 text-red-700"
                              : "bg-gray-100 text-gray-700"
                      }`}
                      >
                        {l.action}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-gray-600">
                      {l.entity || l.entityType || "—"}
                    </td>
                    <td className="px-6 py-3 text-gray-600">
                      {l.user?.username || l.username || "—"}
                    </td>
                    <td className="px-6 py-3 text-gray-500 text-xs">
                      {l.createdAt
                        ? new Date(l.createdAt).toLocaleString()
                        : "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
