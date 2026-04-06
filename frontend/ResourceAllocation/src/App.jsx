import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Register from "./pages/Register";

import AdminDashboard from "./pages/admin/Dashboard";
import ManageFaculty from "./pages/admin/ManageFaculty";
import ManageSubjects from "./pages/admin/ManageSubjects";
import ManageCourses from "./pages/admin/ManageCourses";
import ManageRooms from "./pages/admin/ManageRooms";
import ManageTimeslots from "./pages/admin/ManageTimeslots";
import Timetable from "./pages/admin/Timetable";
import Reports from "./pages/admin/Reports";

import FacultyDashboard from "./pages/faculty/FacultyDashboard";
import Workload from "./pages/faculty/Workload";

import StudentDashboard from "./pages/student/StudentDashboard";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected layout */}
          <Route element={<Layout />}>
            {/* Admin */}
            <Route element={<ProtectedRoute roles={["admin"]} />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/faculty" element={<ManageFaculty />} />
              <Route path="/admin/subjects" element={<ManageSubjects />} />
              <Route path="/admin/courses" element={<ManageCourses />} />
              <Route path="/admin/rooms" element={<ManageRooms />} />
              <Route path="/admin/timeslots" element={<ManageTimeslots />} />
              <Route path="/admin/timetable" element={<Timetable />} />
              <Route path="/admin/reports" element={<Reports />} />
            </Route>

            {/* Faculty */}
            <Route element={<ProtectedRoute roles={["faculty"]} />}>
              <Route path="/faculty/dashboard" element={<FacultyDashboard />} />
              <Route path="/faculty/workload" element={<Workload />} />
            </Route>

            {/* Student */}
            <Route element={<ProtectedRoute roles={["student"]} />}>
              <Route path="/student/dashboard" element={<StudentDashboard />} />
            </Route>
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
