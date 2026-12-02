import { useNavigate, useLocation } from "react-router-dom";

const menuItems = [
  "Dashboard",
  "Employees",
  "Departments",
  "Attendance",
  "Leave Requests",
  "Salary Structures",
  "Payroll",
];

const menuRoutes = {
  Dashboard: "/dashboard",
  Employees: "/employees",
  Departments: "/departments",
  Attendance: "/attendance",
  "Leave Requests": "/leave-requests",
  Payroll: "/payroll",
  "Salary Structures": "/salary",
};

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <aside className="w-64 min-h-screen bg-[#172541] text-white p-5 shrink-0 fixed left-0 top-0">
      <div className="mb-12">
        <h1 className="text-xl font-bold tracking-wide">PEOPLEHUB</h1>

        <p className="text-[9px] text-slate-400 mt-1 tracking-widest">
          HUMAN RESOURCE MANAGEMENT
        </p>
      </div>

      <nav className="space-y-2">
        {menuItems.map((item) => (
          <button
            key={item}
            onClick={() => navigate(menuRoutes[item])}
            className={`w-full text-left px-4 py-3 rounded-lg text-sm transition ${
              location.pathname === menuRoutes[item]
                ? "bg-blue-400/30 text-white font-semibold"
                : "text-slate-300 hover:bg-slate-700"
            }`}
          >
            {item}
          </button>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
