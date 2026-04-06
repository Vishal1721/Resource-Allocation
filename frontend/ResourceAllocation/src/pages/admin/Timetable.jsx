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

export default function Timetable() {
  const [entries, setEntries] = useState([]);
  const [students, setStudents] = useState([]);
  const [facultyUsers, setFacultyUsers] = useState([]);
  const [courseSelectionByStudent, setCourseSelectionByStudent] = useState({});
  const [facultySelectionByUser, setFacultySelectionByUser] = useState({});
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [facultyUsersLoading, setFacultyUsersLoading] = useState(false);
  const [togglingStudentId, setTogglingStudentId] = useState("");
  const [assigningCourseStudentId, setAssigningCourseStudentId] = useState("");
  const [assigningFacultyUserId, setAssigningFacultyUserId] = useState("");
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [genForm, setGenForm] = useState({
    startDate: "",
    endDate: "",
    department: "",
  });
  const [filters, setFilters] = useState({
    department: "",
    faculty: "",
    course: "",
  });
  const [faculties, setFaculties] = useState([]);
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [message, setMessage] = useState("");
  const [studentMessage, setStudentMessage] = useState("");
  const [facultyMessage, setFacultyMessage] = useState("");

  useEffect(() => {
    Promise.all([
      api.get("/faculties"),
      api.get("/courses"),
      api.get("/users", { params: { role: "faculty" } }),
      api.get("/users", { params: { role: "student" } }),
    ]).then(([f, c, facultyRes, s]) => {
      setFaculties(f.data);
      setCourses(c.data);
      setFacultyUsers(facultyRes.data || []);
      setStudents(s.data || []);
      const deptSet = new Set(
        (f.data || [])
          .map((x) => (x.department || "").trim())
          .filter((x) => !!x),
      );
      setDepartments(Array.from(deptSet).sort((a, b) => a.localeCompare(b)));
    });
  }, []);

  const fetchStudents = async () => {
    setStudentsLoading(true);
    try {
      const { data } = await api.get("/users", { params: { role: "student" } });
      setStudents(data || []);
    } finally {
      setStudentsLoading(false);
    }
  };

  const fetchFacultyUsers = async () => {
    setFacultyUsersLoading(true);
    try {
      const { data } = await api.get("/users", { params: { role: "faculty" } });
      setFacultyUsers(data || []);
    } finally {
      setFacultyUsersLoading(false);
    }
  };

  const fetchEntries = async () => {
    setLoading(true);
    const params = {};
    if (filters.department) params.department = filters.department;
    if (filters.faculty) params.faculty = filters.faculty;
    if (filters.course) params.course = filters.course;
    const { data } = await api.get("/timetable", { params });
    setEntries(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchEntries();
    fetchStudents();
    fetchFacultyUsers();
  }, []);

  const toggleStudentAccess = async (student) => {
    if (!student?._id || togglingStudentId) return;
    setStudentMessage("");
    setTogglingStudentId(student._id);
    try {
      const payload = { canViewTimetable: !student.canViewTimetable };
      const { data } = await api.patch(
        `/users/${student._id}/timetable-access`,
        payload,
      );

      setStudents((prev) =>
        prev.map((s) => (s._id === student._id ? { ...s, ...data } : s)),
      );
      setStudentMessage(
        `${student.username} timetable access ${payload.canViewTimetable ? "enabled" : "disabled"}.`,
      );
    } catch (err) {
      if (err.response?.status === 403) {
        setStudentMessage(
          "Forbidden: your current session is not admin. Re-login as admin (and avoid mixed user sessions across tabs).",
        );
      } else {
        setStudentMessage(
          err.response?.data?.error || "Failed to update student access.",
        );
      }
    } finally {
      setTogglingStudentId("");
    }
  };

  const assignCourseToStudent = async (student) => {
    if (!student?._id || assigningCourseStudentId) return;
    const selectedCourseId = courseSelectionByStudent[student._id];
    if (!selectedCourseId) {
      setStudentMessage("Please select a course before assigning.");
      return;
    }

    setStudentMessage("");
    setAssigningCourseStudentId(student._id);
    try {
      const { data } = await api.patch(`/users/${student._id}/course`, {
        courseId: selectedCourseId,
      });
      setStudents((prev) =>
        prev.map((s) => (s._id === student._id ? { ...s, ...data } : s)),
      );
      setStudentMessage(`${student.username} course assigned successfully.`);
    } catch (err) {
      if (err.response?.status === 403) {
        setStudentMessage(
          "Forbidden: your current session is not admin. Re-login as admin (and avoid mixed user sessions across tabs).",
        );
      } else {
        setStudentMessage(
          err.response?.data?.error || "Failed to assign course.",
        );
      }
    } finally {
      setAssigningCourseStudentId("");
    }
  };

  const assignFacultyToUser = async (facultyUser) => {
    if (!facultyUser?._id || assigningFacultyUserId) return;
    const selectedFacultyId = facultySelectionByUser[facultyUser._id];
    if (!selectedFacultyId) {
      setFacultyMessage("Please select a faculty profile before assigning.");
      return;
    }

    setFacultyMessage("");
    setAssigningFacultyUserId(facultyUser._id);
    try {
      const { data } = await api.patch(`/users/${facultyUser._id}/faculty`, {
        facultyId: selectedFacultyId,
      });
      setFacultyUsers((prev) =>
        prev.map((u) => (u._id === facultyUser._id ? { ...u, ...data } : u)),
      );
      setFacultyMessage(
        `${facultyUser.username} faculty profile assigned successfully.`,
      );
    } catch (err) {
      if (err.response?.status === 403) {
        setFacultyMessage(
          "Forbidden: your current session is not admin. Re-login as admin (and avoid mixed user sessions across tabs).",
        );
      } else {
        setFacultyMessage(
          err.response?.data?.error || "Failed to assign faculty profile.",
        );
      }
    } finally {
      setAssigningFacultyUserId("");
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);
    setMessage("");
    try {
      const payload = {
        startDate: genForm.startDate,
        endDate: genForm.endDate,
      };
      if (genForm.department) {
        payload.department = genForm.department;
      }

      const { data } = await api.post("/timetable/generate", payload);
      const generatedCount = data.entries?.length || 0;
      if (generatedCount === 0) {
        const attemptedSubjects =
          data?.diagnostics?.filteredByDepartment ||
          data?.diagnostics?.subjects ||
          0;
        const slotCount = data?.diagnostics?.timeslots || 0;
        setMessage(
          `Generated 0 entries. Check that subjects are linked to matching department and date range includes available timeslot days. (subjects considered: ${attemptedSubjects}, timeslots: ${slotCount})`,
        );
      } else {
        setMessage(`Generated ${generatedCount} entries successfully!`);
      }
      fetchEntries();
    } catch (err) {
      setMessage(err.response?.data?.message || "Generation failed");
    }
    setGenerating(false);
  };

  // Group entries by day for a grid
  const grouped = DAYS.reduce((acc, day) => {
    acc[day] = entries
      .filter((e) => e.timeslot?.day === day)
      .sort((a, b) =>
        (a.timeslot?.start_time || "").localeCompare(
          b.timeslot?.start_time || "",
        ),
      );
    return acc;
  }, {});

  const inputCls =
    "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none";

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Timetable</h1>

      {/* Generate Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Generate Timetable
        </h2>
        <form
          onSubmit={handleGenerate}
          className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end"
        >
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              required
              value={genForm.startDate}
              onChange={(e) =>
                setGenForm({ ...genForm, startDate: e.target.value })
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End Date
            </label>
            <input
              type="date"
              required
              value={genForm.endDate}
              onChange={(e) =>
                setGenForm({ ...genForm, endDate: e.target.value })
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Department
            </label>
            <select
              value={genForm.department}
              onChange={(e) =>
                setGenForm({ ...genForm, department: e.target.value })
              }
              className={inputCls}
            >
              <option value="">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={generating}
            className="bg-emerald-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition disabled:opacity-50"
          >
            {generating ? "Generating…" : "Generate"}
          </button>
        </form>
        {message && (
          <p className="mt-3 text-sm font-medium text-emerald-700 bg-emerald-50 px-4 py-2 rounded-lg">
            {message}
          </p>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Filter</h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Department
            </label>
            <input
              value={filters.department}
              onChange={(e) =>
                setFilters({ ...filters, department: e.target.value })
              }
              className={inputCls}
              placeholder="All"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Faculty
            </label>
            <select
              value={filters.faculty}
              onChange={(e) =>
                setFilters({ ...filters, faculty: e.target.value })
              }
              className={inputCls}
            >
              <option value="">All</option>
              {faculties.map((f) => (
                <option key={f._id} value={f._id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Course
            </label>
            <select
              value={filters.course}
              onChange={(e) =>
                setFilters({ ...filters, course: e.target.value })
              }
              className={inputCls}
            >
              <option value="">All</option>
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={fetchEntries}
            className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition"
          >
            Apply
          </button>
        </div>
      </div>

      {/* Faculty Profile Assignment */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <div className="flex items-center justify-between mb-4 gap-2">
          <h2 className="text-lg font-semibold text-gray-800">
            Teacher Profile Assignment
          </h2>
          <button
            onClick={fetchFacultyUsers}
            className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-200 transition"
          >
            Refresh
          </button>
        </div>
        <p className="text-sm text-gray-500 mb-4">
          Link each teacher login to a faculty profile. The faculty dashboard
          uses this profile to load the assigned timetable entries.
        </p>

        {facultyMessage && (
          <p className="mb-3 text-sm font-medium text-indigo-700 bg-indigo-50 px-4 py-2 rounded-lg">
            {facultyMessage}
          </p>
        )}

        {facultyUsersLoading ? (
          <p className="text-sm text-gray-400">Loading faculty users…</p>
        ) : facultyUsers.length === 0 ? (
          <p className="text-sm text-gray-400">No faculty users found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b border-gray-100">
                  <th className="py-2 pr-3 font-medium">Teacher Login</th>
                  <th className="py-2 pr-3 font-medium">Faculty Profile</th>
                  <th className="py-2 pr-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {facultyUsers.map((facultyUser) => {
                  const selectedFacultyId =
                    facultySelectionByUser[facultyUser._id] ||
                    facultyUser.faculty?._id ||
                    "";

                  return (
                    <tr
                      key={facultyUser._id}
                      className="border-b border-gray-50"
                    >
                      <td className="py-2 pr-3 text-gray-800">
                        {facultyUser.username}
                      </td>
                      <td className="py-2 pr-3 text-gray-600">
                        <select
                          value={selectedFacultyId}
                          onChange={(e) =>
                            setFacultySelectionByUser((prev) => ({
                              ...prev,
                              [facultyUser._id]: e.target.value,
                            }))
                          }
                          className="w-full max-w-[280px] px-2 py-1 border border-gray-300 rounded-md text-xs"
                        >
                          <option value="">Select faculty profile</option>
                          {faculties.map((f) => (
                            <option key={f._id} value={f._id}>
                              {f.name}
                              {f.department ? ` (${f.department})` : ""}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2">
                        <button
                          onClick={() => assignFacultyToUser(facultyUser)}
                          disabled={
                            assigningFacultyUserId === facultyUser._id ||
                            !selectedFacultyId
                          }
                          className="px-3 py-1.5 rounded-lg text-xs font-medium transition disabled:opacity-50 bg-indigo-600 text-white hover:bg-indigo-700"
                        >
                          {assigningFacultyUserId === facultyUser._id
                            ? "Assigning..."
                            : facultyUser.faculty?._id === selectedFacultyId
                              ? "Update profile"
                              : "Assign profile"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Student Access Control */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <div className="flex items-center justify-between mb-4 gap-2">
          <h2 className="text-lg font-semibold text-gray-800">
            Student Timetable Access
          </h2>
          <button
            onClick={fetchStudents}
            className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-200 transition"
          >
            Refresh
          </button>
        </div>
        <p className="text-sm text-gray-500 mb-4">
          Enable access only for students who should view the generated
          timetable.
        </p>

        {studentMessage && (
          <p className="mb-3 text-sm font-medium text-indigo-700 bg-indigo-50 px-4 py-2 rounded-lg">
            {studentMessage}
          </p>
        )}

        {studentsLoading ? (
          <p className="text-sm text-gray-400">Loading students…</p>
        ) : students.length === 0 ? (
          <p className="text-sm text-gray-400">No student users found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b border-gray-100">
                  <th className="py-2 pr-3 font-medium">Student</th>
                  <th className="py-2 pr-3 font-medium">Course</th>
                  <th className="py-2 pr-3 font-medium">Access</th>
                  <th className="py-2 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student._id} className="border-b border-gray-50">
                    <td className="py-2 pr-3 text-gray-800">
                      {student.username}
                    </td>
                    <td className="py-2 pr-3 text-gray-600">
                      {student.course?.name ? (
                        `${student.course.name}${student.course.semester ? ` (Sem ${student.course.semester})` : ""}`
                      ) : (
                        <select
                          value={courseSelectionByStudent[student._id] || ""}
                          onChange={(e) =>
                            setCourseSelectionByStudent((prev) => ({
                              ...prev,
                              [student._id]: e.target.value,
                            }))
                          }
                          className="w-full max-w-[220px] px-2 py-1 border border-gray-300 rounded-md text-xs"
                        >
                          <option value="">Select course</option>
                          {courses.map((c) => (
                            <option key={c._id} value={c._id}>
                              {c.name}
                              {c.semester ? ` (Sem ${c.semester})` : ""}
                            </option>
                          ))}
                        </select>
                      )}
                    </td>
                    <td className="py-2 pr-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          student.canViewTimetable
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {student.canViewTimetable ? "Enabled" : "Disabled"}
                      </span>
                    </td>
                    <td className="py-2">
                      {(() => {
                        const canEnable = !!student.course;
                        const isSaving = togglingStudentId === student._id;
                        const isAssigning =
                          assigningCourseStudentId === student._id;
                        const disableButton =
                          isSaving || (!student.canViewTimetable && !canEnable);
                        const selectedCourseId =
                          courseSelectionByStudent[student._id];
                        return student.course ? (
                          <button
                            onClick={() => toggleStudentAccess(student)}
                            disabled={disableButton}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition disabled:opacity-50 ${
                              student.canViewTimetable
                                ? "bg-amber-600 text-white hover:bg-amber-700"
                                : "bg-emerald-600 text-white hover:bg-emerald-700"
                            }`}
                          >
                            {isSaving
                              ? "Saving..."
                              : student.canViewTimetable
                                ? "Disable"
                                : "Enable"}
                          </button>
                        ) : (
                          <button
                            onClick={() => assignCourseToStudent(student)}
                            disabled={isAssigning || !selectedCourseId}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium transition disabled:opacity-50 bg-teal-600 text-white hover:bg-teal-700"
                          >
                            {isAssigning ? "Assigning..." : "Assign course"}
                          </button>
                        );
                      })()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Timetable Grid */}
      {loading ? (
        <p className="text-center py-12 text-gray-400">Loading timetable…</p>
      ) : entries.length === 0 ? (
        <p className="text-center py-12 text-gray-400">
          No timetable entries found. Generate one above.
        </p>
      ) : (
        <div className="space-y-4">
          {DAYS.map(
            (day) =>
              grouped[day]?.length > 0 && (
                <div
                  key={day}
                  className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
                >
                  <div className="bg-indigo-50 px-6 py-3 border-b border-indigo-100">
                    <h3 className="font-semibold text-indigo-800">{day}</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 divide-x divide-y divide-gray-100">
                    {grouped[day].map((entry) => (
                      <div key={entry._id} className="p-4 hover:bg-gray-50">
                        <div className="flex justify-between items-start">
                          <span className="text-sm font-semibold text-gray-900">
                            {entry.subject?.name || "—"}
                          </span>
                          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                            {entry.timeslot?.start_time} –{" "}
                            {entry.timeslot?.end_time}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          Faculty: {entry.faculty?.name || "—"}
                        </p>
                        <p className="text-xs text-gray-500">
                          Room: {entry.room?.room_number || "—"}
                        </p>
                        {entry.course && (
                          <p className="text-xs text-gray-500">
                            Course: {entry.course?.name || "—"}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ),
          )}
        </div>
      )}
    </div>
  );
}
