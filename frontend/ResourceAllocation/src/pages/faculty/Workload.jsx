import { useState, useEffect } from "react";
import api from "../../api";

export default function Workload() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/workload")
      .then(({ data }) => setData(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return <p className="text-center py-16 text-gray-400">Loading workload…</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Workload</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <p className="text-sm text-gray-500">Total Hours Assigned</p>
          <p className="text-4xl font-bold text-indigo-600 mt-2">
            {data?.totalHours ?? data?.total_hours ?? 0}
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <p className="text-sm text-gray-500">Subjects Teaching</p>
          <p className="text-4xl font-bold text-emerald-600 mt-2">
            {data?.subjects?.length ?? 0}
          </p>
        </div>
      </div>

      {data?.subjects?.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800">Subject Breakdown</h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 font-medium text-gray-500">
                  Subject
                </th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">
                  Hours
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.subjects.map((s, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="px-6 py-3 font-medium text-gray-900">
                    {s.name || s.subject?.name || "—"}
                  </td>
                  <td className="px-6 py-3 text-gray-600">
                    {s.hours ?? s.required_hours ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
