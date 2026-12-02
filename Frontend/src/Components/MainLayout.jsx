import Sidebar from "./Sidebar";
import { Outlet } from "react-router-dom";

function MainLayout() {
  return (
    <div className="min-h-screen bg-slate-100 flex">
      <Sidebar />

      <main className="ml-64 flex-1 min-w-0">
        <Outlet />
      </main>
    </div>
  );
}

export default MainLayout;
