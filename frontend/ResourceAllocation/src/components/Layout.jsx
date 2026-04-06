import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

export default function Layout() {
  return (
    <div className="app-shell">
      <div className="app-shell__backdrop" aria-hidden="true">
        <div className="app-shell__blob app-shell__blob--one" />
        <div className="app-shell__blob app-shell__blob--two" />
      </div>
      <Navbar />
      <main className="content-shell page-frame px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <Outlet />
      </main>
    </div>
  );
}
