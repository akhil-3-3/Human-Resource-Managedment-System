import { useEffect, useState } from "react";
import api from "../services/api";

function Attendance() {
  const [attendance, setAttendance] = useState([]);
  const [totalAttendance, setTotalAttendance] = useState(0);
  const [workDate, setWorkDate] = useState("2026-11-11");
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize] = useState(4);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const getAttendance = async () => {
    try {
      setLoading(true);
      setError("");

      const endpoints = {
        all: "/api/EmployeeAttendance/all",
        late: "/api/EmployeeAttendance/late-attendance",
        absent: "/api/EmployeeAttendance/absent",
        leave: "/api/EmployeeAttendance/on-leave",
      };

      const response = await api.get(endpoints[filter], {
        params: {
          workDate,
          pageNumber,
          pageSize,
        },
      });

      setAttendance(response.data);

      if (filter === "all") {
        const countResponse = await api.get(
          "/api/EmployeeAttendance/total-count",
          {
            params: { workDate },
          },
        );

        setTotalAttendance(countResponse.data);
      } else {
        setTotalAttendance(0);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to fetch attendance records.",
      );
      setAttendance([]);
      setTotalAttendance(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAttendance();
  }, [workDate, pageNumber, filter]);

  const formatTime = (time) => {
    if (!time) return "-";

    const [hours, minutes] = time.split(":");
    const date = new Date();
    date.setHours(Number(hours), Number(minutes), 0);

    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatWorkingHours = (minutes) => {
    if (minutes === null || minutes === undefined) return "-";

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    return `${hours}h ${remainingMinutes}m`;
  };

  const handleDateChange = (e) => {
    setWorkDate(e.target.value);
    setPageNumber(1);
  };

  const handleFilterChange = (e) => {
    setFilter(e.target.value);
    setPageNumber(1);
  };

  const getTableTitle = () => {
    switch (filter) {
      case "late":
        return "Late Attendance";
      case "absent":
        return "Absent Employees";
      case "leave":
        return "Employees on Leave";
      default:
        return "All Employee Attendance";
    }
  };

  const getTableDescription = () => {
    switch (filter) {
      case "late":
        return "Employees who checked in after 09:00 AM";
      case "absent":
        return "Employees who have no attendance record on the selected date";
      case "leave":
        return "Employees with approved leave on the selected date";
      default:
        return "All employees' attendance records for the selected date";
    }
  };

  const getSummaryTitle = () => {
    switch (filter) {
      case "late":
        return "Late Check-ins (Current Page)";
      case "absent":
        return "Absent Employees (Current Page)";
      case "leave":
        return "Employees on Leave (Current Page)";
      default:
        return "Total Attendance";
    }
  };

  const getEmptyMessage = () => {
    switch (filter) {
      case "absent":
        return "No absent employees found for this date.";
      case "leave":
        return "No employees on leave for this date.";
      default:
        return "No attendance records found for this date.";
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Employee Attendance
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View employee attendance, late check-ins, absent employees and leave
            records
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <select
            value={filter}
            onChange={handleFilterChange}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500"
          >
            <option value="all">All Attendance</option>
            <option value="late">Late Attendance (After 9 AM)</option>
            <option value="absent">Absent Employees</option>
            <option value="leave">Employees on Leave</option>
          </select>

          <input
            type="date"
            value={workDate}
            onChange={handleDateChange}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500"
          />
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">{getSummaryTitle()}</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-800">
            {filter === "all" ? totalAttendance : attendance.length}
          </h2>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Selected Date</p>
          <h2 className="mt-2 text-lg font-bold text-slate-800">{workDate}</h2>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Records Per Page</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-800">{pageSize}</h2>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              {getTableTitle()}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {getTableDescription()}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-500">
            Loading attendance records...
          </div>
        ) : error ? (
          <div className="py-12 text-center text-red-500">{error}</div>
        ) : attendance.length === 0 ? (
          <div className="py-12 text-center text-slate-500">
            {getEmptyMessage()}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Employee Code</th>
                  <th className="px-6 py-4">Employee Name</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Check In</th>
                  <th className="px-6 py-4">Check Out</th>
                  <th className="px-6 py-4">Working Hours</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {attendance.map((item, index) => (
                  <tr
                    key={`${item.employeeCode}-${index}`}
                    className="hover:bg-slate-50"
                  >
                    <td className="whitespace-nowrap px-6 py-4 font-medium text-blue-600">
                      {item.employeeCode}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-800">
                      {item.employeeName}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      {item.departmentName}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 font-medium text-orange-600">
                      {formatTime(item.checkIn)}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      {formatTime(item.checkOut)}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      {formatWorkingHours(item.workingMinutes)}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          item.status === "Present"
                            ? "bg-green-100 text-green-700"
                            : item.status === "Absent"
                              ? "bg-red-100 text-red-700"
                              : item.status === "Leave"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-slate-200 px-6 py-4">
          <p className="text-sm text-slate-500">Page {pageNumber}</p>

          <div className="flex gap-2">
            <button
              onClick={() => setPageNumber((prev) => Math.max(1, prev - 1))}
              disabled={pageNumber === 1 || loading}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <button
              onClick={() => setPageNumber((prev) => prev + 1)}
              disabled={attendance.length < pageSize || loading}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Attendance;
