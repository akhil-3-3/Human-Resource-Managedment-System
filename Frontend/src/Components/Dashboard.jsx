import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import api from "../services/api";

const departmentColors = [
  "#5272f2",
  "#20ae83",
  "#f5a23d",
  "#a47bea",
  "#ec6b8b",
  "#38bdf8",
];

function Dashboard() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const getDashboardDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/dashboard");

      setDashboard(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getDashboardDetails();
  }, []);

  // LOGOUT
  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      await api.post("/api/User/logout");
    } catch (error) {
      console.error("Logout API error:", error);
    } finally {
      localStorage.removeItem("token");
      navigate("/login", { replace: true });
    }
  };

  const summary = dashboard?.summary || {};
  const statistics = dashboard?.statistics || {};

  const departmentData = (dashboard?.departments || []).map(
    (department, index) => ({
      name: department.departmentName,
      value: Number(department.totalEmployees),
      color: departmentColors[index % departmentColors.length],
    }),
  );

  const attendanceData = (dashboard?.attendance || []).map((item) => ({
    day: new Date(item.workDate).toLocaleDateString("en-US", {
      weekday: "short",
      timeZone: "UTC",
    }),
    attendance: Number(item.totalAttendance),
    date: new Date(item.workDate).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      timeZone: "UTC",
    }),
  }));

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Header */}
      <header className="h-20 bg-white px-8 flex items-center justify-between border-b border-slate-200">
        <div className="text-sm text-slate-500">
          Dashboard <span className="mx-2">/</span> Overview
        </div>

        <div className="flex items-center gap-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center text-sm font-bold text-blue-900">
              A
            </div>

            <span className="text-sm font-medium text-slate-700">Admin</span>
          </div>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition disabled:opacity-50"
          >
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </header>

      {/* Dashboard Body */}
      <div className="p-8">
        {/* Title */}
        <div className="mb-7">
          <h2 className="text-3xl font-bold text-slate-800">Dashboard</h2>

          <p className="text-sm text-slate-500 mt-1">
            Overview of your workforce
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center h-64">
            <p className="text-blue-900 font-semibold">Loading Dashboard...</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="bg-white p-8 rounded-xl shadow text-center">
            <p className="text-red-600 mb-4">{error}</p>

            <button
              onClick={getDashboardDetails}
              className="bg-blue-900 text-white px-6 py-2 rounded-lg"
            >
              Retry
            </button>
          </div>
        )}

        {/* Dashboard Data */}
        {!loading && !error && (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
              <SummaryCard
                title="TOTAL EMPLOYEES"
                value={summary.totalEmployees ?? 0}
                subtitle={`+${statistics.employeesRegisteredThisMonth ?? 0} this month`}
                color="bg-indigo-100"
              />

              <SummaryCard
                title="ACTIVE EMPLOYEES"
                value={summary.activeEmployees ?? 0}
                subtitle={`${statistics.activePercentage ?? 0}% of workforce`}
                color="bg-emerald-100"
              />

              <SummaryCard
                title="PRESENT TODAY"
                value={summary.presentToday ?? 0}
                subtitle={`${statistics.presentPercentage ?? 0}% attendance`}
                color="bg-orange-100"
              />

              <SummaryCard
                title="ON LEAVE"
                value={summary.onLeave ?? 0}
                subtitle={`${statistics.onLeavePercentage ?? 0}% of workforce`}
                color="bg-purple-100"
              />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 mb-6">
              {/* Attendance Chart */}
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h3 className="text-lg font-bold text-slate-800">
                  Attendance Overview
                </h3>

                <p className="text-xs text-slate-400 mt-1 mb-5">
                  Last 7 days attendance trend
                </p>

                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={attendanceData}
                      margin={{
                        top: 5,
                        right: 5,
                        left: -25,
                        bottom: 0,
                      }}
                    >
                      <CartesianGrid vertical={false} stroke="#e5eaf1" />

                      <XAxis
                        dataKey="day"
                        axisLine={false}
                        tickLine={false}
                        tick={{
                          fontSize: 11,
                          fill: "#94a3b8",
                        }}
                      />

                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        allowDecimals={false}
                      />

                      <Tooltip
                        formatter={(value) => [value, "Employees Present"]}
                        labelFormatter={(label, payload) =>
                          payload?.[0]?.payload?.date || label
                        }
                      />

                      <Line
                        type="linear"
                        dataKey="attendance"
                        stroke="#5272f2"
                        strokeWidth={3}
                        dot={{
                          r: 3,
                          fill: "#5272f2",
                          stroke: "#ffffff",
                          strokeWidth: 2,
                        }}
                        activeDot={{ r: 5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Department Distribution */}
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h3 className="text-lg font-bold text-slate-800">
                  Department Distribution
                </h3>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mt-5">
                  {/* Pie Chart */}
                  <div className="w-56 h-56 relative shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={departmentData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={85}
                          paddingAngle={0}
                          stroke="none"
                        >
                          {departmentData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>

                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>

                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-2xl font-bold text-slate-800">
                        {summary.totalEmployees ?? 0}
                      </span>

                      <span className="text-[10px] text-slate-400">People</span>
                    </div>
                  </div>

                  {/* Department Details */}
                  <div className="space-y-4">
                    {departmentData.map((department) => (
                      <div
                        key={department.name}
                        className="flex items-center gap-3 text-xs text-slate-500"
                      >
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{
                            backgroundColor: department.color,
                          }}
                        />

                        <span className="w-20">{department.name}</span>

                        <span className="font-semibold text-slate-700">
                          {department.value}
                        </span>
                      </div>
                    ))}

                    {departmentData.length === 0 && (
                      <p className="text-sm text-slate-400">
                        No department data available.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            
          </>
        )}
      </div>
    </div>
  );
}

function SummaryCard({ title, value, subtitle, color }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl h-[114px] px-3 py-3">
      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-lg shrink-0 ${color}`} />

        <p className="text-[10px] font-bold text-slate-500 tracking-wide whitespace-nowrap">
          {title}
        </p>
      </div>

      <div className="flex items-end justify-between mt-1.5">
        <h3 className="text-[28px] leading-8 font-bold text-slate-800">
          {value}
        </h3>

        <span className="text-[11px] text-slate-400 text-right mb-1 whitespace-nowrap">
          {subtitle}
        </span>
      </div>
    </div>
  );
}

export default Dashboard;
