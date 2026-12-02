import { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../Services/api";

function EmployeeDashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const userId = location.state?.userId;

  const [activeTab, setActiveTab] = useState("Overview");
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [employeeAttendance, setEmployeeAttendance] = useState([]);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [attendanceError, setAttendanceError] = useState("");
  const [attendancePage, setAttendancePage] = useState(1);
  const [attendanceTotalPages, setAttendanceTotalPages] = useState(0);
  const [attendanceTotalRecords, setAttendanceTotalRecords] = useState(0);
  const attendancePageSize = 10;

  const [attendanceOverview, setAttendanceOverview] = useState({
    presentRecords: 0,
    absentRecords: 0,
    lateArrivals: 0,
    workingMinutes: 0,
  });

  const [overviewLoading, setOverviewLoading] = useState(false);
  const [overviewError, setOverviewError] = useState("");

  const [attendanceActionLoading, setAttendanceActionLoading] = useState(false);
  const [attendanceActionMessage, setAttendanceActionMessage] = useState("");
  const [attendanceActionError, setAttendanceActionError] = useState("");

  const [leaveRequests, setLeaveRequests] = useState([]);
  const [leaveLoading, setLeaveLoading] = useState(false);
  const [leaveError, setLeaveError] = useState("");
  const [leaveMessage, setLeaveMessage] = useState("");
  const [submittingLeave, setSubmittingLeave] = useState(false);
  const [cancellingLeaveId, setCancellingLeaveId] = useState(null);

  const [leaveTypes, setLeaveTypes] = useState([]);
  const [leaveTypesLoading, setLeaveTypesLoading] = useState(false);
  const [leaveTypesError, setLeaveTypesError] = useState("");

  const [leaveForm, setLeaveForm] = useState({
    leaveTypeId: "",
    fromDate: "",
    toDate: "",
    reason: "",
  });

  useEffect(() => {
    const fetchEmployee = async () => {
      if (!userId) {
        setError("User ID not found. Please login again.");
        setLoading(false);
        return;
      }

      try {
        const response = await api.get(`/api/Employee/${userId}`);
        setEmployee(response.data);
      } catch (err) {
        setError(getErrorMessage(err, "Failed to load employee profile."));
      } finally {
        setLoading(false);
      }
    };

    fetchEmployee();
  }, [userId]);

  const fetchEmployeeAttendance = useCallback(
    async (employeeId, pageNumber = 1) => {
      if (!employeeId) return;

      setAttendanceLoading(true);
      setAttendanceError("");

      try {
        const response = await api.get(
          `/api/EmployeeAttendance/${employeeId}`,
          {
            params: {
              pageNumber,
              pageSize: attendancePageSize,
            },
          },
        );

        const result = response.data;

        setEmployeeAttendance(result.data || []);
        setAttendancePage(result.pageNumber || pageNumber);
        setAttendanceTotalPages(result.totalPages || 0);
        setAttendanceTotalRecords(result.totalRecords || 0);
      } catch (err) {
        setEmployeeAttendance([]);
        setAttendanceTotalPages(0);
        setAttendanceTotalRecords(0);
        setAttendanceError(
          getErrorMessage(err, "Failed to load attendance records."),
        );
      } finally {
        setAttendanceLoading(false);
      }
    },
    [],
  );

  const fetchAttendanceOverview = useCallback(async (employeeId) => {
    if (!employeeId) return;

    setOverviewLoading(true);
    setOverviewError("");

    try {
      const response = await api.get(
        `/api/EmployeeAttendance/overview/${employeeId}`,
      );

      setAttendanceOverview(response.data);
    } catch (err) {
      setOverviewError(
        getErrorMessage(err, "Failed to load attendance overview."),
      );
    } finally {
      setOverviewLoading(false);
    }
  }, []);

  useEffect(() => {
    if (employee?.employeeId) {
      fetchEmployeeAttendance(employee.employeeId, attendancePage);
    }
  }, [employee?.employeeId, attendancePage, fetchEmployeeAttendance]);

  useEffect(() => {
    if (employee?.employeeId) {
      fetchAttendanceOverview(employee.employeeId);
    }
  }, [employee?.employeeId, fetchAttendanceOverview]);

  useEffect(() => {
    const fetchLeaveTypes = async () => {
      setLeaveTypesLoading(true);
      setLeaveTypesError("");

      try {
        const response = await api.get("/api/LeaveRequests/leave-types");
        const data = Array.isArray(response.data) ? response.data : [];

        setLeaveTypes(data);

        if (data.length > 0) {
          setLeaveForm((previous) => ({
            ...previous,
            leaveTypeId: String(data[0].leaveTypeId),
          }));
        }
      } catch (err) {
        setLeaveTypes([]);
        setLeaveTypesError(getErrorMessage(err, "Failed to load leave types."));
      } finally {
        setLeaveTypesLoading(false);
      }
    };

    fetchLeaveTypes();
  }, []);

  const fetchLeaveRequests = useCallback(async (employeeId) => {
    if (!employeeId) return;

    setLeaveLoading(true);
    setLeaveError("");

    try {
      const response = await api.get(
        `/api/LeaveRequests?employeeId=${employeeId}`,
      );

      setLeaveRequests(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setLeaveError(getErrorMessage(err, "Failed to load leave requests."));
    } finally {
      setLeaveLoading(false);
    }
  }, []);

  useEffect(() => {
    if (employee?.employeeId) {
      fetchLeaveRequests(employee.employeeId);
    }
  }, [employee?.employeeId, fetchLeaveRequests]);

  const handleAttendanceAction = async (action) => {
    if (!employee?.employeeId) return;

    setAttendanceActionLoading(true);
    setAttendanceActionMessage("");
    setAttendanceActionError("");

    try {
      const response = await api.post(
        `/api/EmployeeAttendance/${action}/${employee.employeeId}`,
      );

      setAttendanceActionMessage(response.data.message);

      await fetchEmployeeAttendance(employee.employeeId, 1);
      await fetchAttendanceOverview(employee.employeeId);
    } catch (err) {
      setAttendanceActionError(
        getErrorMessage(err, `Failed to ${action.replace("-", " ")}.`),
      );
    } finally {
      setAttendanceActionLoading(false);
    }
  };

  const handleLeaveSubmit = async (e) => {
    e.preventDefault();

    setLeaveError("");
    setLeaveMessage("");

    if (!employee?.employeeId) {
      setLeaveError("Employee information not found.");
      return;
    }

    if (leaveForm.fromDate > leaveForm.toDate) {
      setLeaveError("To Date must be after or equal to From Date.");
      return;
    }

    setSubmittingLeave(true);

    try {
      await api.post("/api/LeaveRequests", {
        employeeId: employee.employeeId,
        leavetypeId: Number(leaveForm.leaveTypeId),
        fromDate: leaveForm.fromDate,
        toDate: leaveForm.toDate,
        reason: leaveForm.reason,
        status: "Pending",
        approvedBy: null,
        remarks: null,
      });

      setLeaveMessage("Leave request submitted successfully!");

      setLeaveForm({
        leaveTypeId: leaveTypes.length ? String(leaveTypes[0].leaveTypeId) : "",
        fromDate: "",
        toDate: "",
        reason: "",
      });

      await fetchLeaveRequests(employee.employeeId);
    } catch (err) {
      setLeaveError(getErrorMessage(err, "Failed to submit leave request."));
    } finally {
      setSubmittingLeave(false);
    }
  };

  const handleCancelLeave = async (leaveId) => {
    if (!window.confirm("Are you sure you want to cancel this leave request?"))
      return;

    setLeaveError("");
    setLeaveMessage("");
    setCancellingLeaveId(leaveId);

    try {
      await api.delete(`/api/LeaveRequests?leaveId=${leaveId}`);

      setLeaveMessage("Leave request cancelled successfully.");
      await fetchLeaveRequests(employee.employeeId);
    } catch (err) {
      setLeaveError(getErrorMessage(err, "Failed to cancel leave request."));
    } finally {
      setCancellingLeaveId(null);
    }
  };

  const stats = [
    {
      title: "Present Records",
      value: attendanceOverview.presentRecords,
      icon: "P",
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Absent Records",
      value: attendanceOverview.absentRecords,
      icon: "A",
      color: "bg-red-50 text-red-600",
    },
    {
      title: "Late Arrivals",
      value: attendanceOverview.lateArrivals,
      icon: "L",
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Working Hours",
      value: formatWorkingMinutes(attendanceOverview.workingMinutes),
      icon: "H",
      color: "bg-blue-50 text-blue-600",
    },
  ];

  const today = getTodayDate();

  const todayAttendance = employeeAttendance.find(
    (item) => formatDate(item.workDate) === today,
  );

  const menuItems = [
    { name: "Overview", icon: "OV" },
    { name: "My Profile", icon: "PR" },
    { name: "Attendance", icon: "AT" },
    { name: "Leave Request", icon: "LV" },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-500 font-medium">
            Loading employee profile...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="bg-white p-8 rounded-xl shadow-sm text-center">
          <p className="text-red-600 mb-5">{error}</p>
          <button
            onClick={() => navigate("/")}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Employee profile not found.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb] flex">
      <aside className="w-64 bg-[#111827] text-white hidden md:flex flex-col shadow-xl shrink-0">
        <div className="p-6 border-b border-slate-700/70">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center text-sm font-bold tracking-wide shadow-sm">
              HR
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-wide">Mini HRMS</h1>
              <p className="text-xs text-slate-400 mt-1">Employee Portal</p>
            </div>
          </div>
        </div>

        <div className="px-5 pt-8 pb-3">
          <p className="text-[10px] uppercase tracking-[2px] font-bold text-slate-500">
            Main Menu
          </p>
        </div>

        <nav className="px-4 space-y-2 flex-1">
          {menuItems.map((item) => (
            <button
              key={item.name}
              onClick={() => {
                setActiveTab(item.name);
                setLeaveMessage("");
                setLeaveError("");
              }}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium text-left transition-all duration-200 ${
                activeTab === item.name
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-900/30"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-[10px] font-bold tracking-wide">
                {item.icon}
              </span>
              {item.name}
              {activeTab === item.name && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white"></span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-5 border-t border-slate-700/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white">
              {employee.employeeName?.charAt(0)?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-sm truncate">
                {employee.employeeName}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {employee.employeeCode}
              </p>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-5 md:p-8 lg:p-10">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
          <div>
            <p className="text-sm font-semibold text-blue-600 mb-1">
              EMPLOYEE PORTAL
            </p>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800">
              {activeTab === "Overview" ? "Employee Dashboard" : activeTab}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Welcome back, {employee.employeeName}
            </p>
          </div>
          <div className="flex items-center gap-3 bg-white px-4 py-3 rounded-xl border border-slate-200 shadow-sm">
            <div className="w-9 h-9 bg-blue-50 text-blue-700 rounded-lg flex items-center justify-center text-xs font-bold">
              HR
            </div>
            <div>
              <p className="text-xs text-slate-400">Logged in as</p>
              <p className="text-sm font-semibold text-slate-700">Employee</p>
            </div>
          </div>
        </div>

        {activeTab === "Overview" && (
          <div className="space-y-7">
            <div className="relative overflow-hidden bg-blue-700 rounded-xl p-7 md:p-9 text-white shadow-sm">
              <div className="absolute -right-10 -top-20 w-72 h-72 bg-white/10 rounded-full"></div>
              <div className="absolute right-36 -bottom-32 w-64 h-64 bg-white/10 rounded-full"></div>

              <div className="relative z-10 flex flex-col md:flex-row md:justify-between md:items-center gap-6">
                <div>
                  <p className="text-blue-100 text-sm font-medium mb-3">
                    WELCOME TO YOUR WORKSPACE
                  </p>
                  <h3 className="text-2xl md:text-3xl font-bold mb-2">
                    {employee.employeeName}
                  </h3>
                  <p className="text-blue-100 text-sm mb-5">
                    {employee.employeeCode} · Employee Account
                  </p>
                  <button
                    onClick={() => setActiveTab("My Profile")}
                    className="bg-white text-blue-700 px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-50 transition shadow-sm"
                  >
                    View Profile →
                  </button>
                </div>
                <div className="hidden md:flex w-24 h-24 rounded-xl bg-white/10 border border-white/20 items-center justify-center text-2xl font-semibold tracking-wider">
                  HR
                </div>
              </div>
            </div>

            <div>
              <div className="mb-4">
                <h3 className="text-lg font-bold text-slate-800">
                  Attendance Overview
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Your complete attendance summary
                </p>
                {overviewError && (
                  <p className="text-sm text-red-600 mt-2">{overviewError}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {stats.map((stat) => (
                  <div
                    key={stat.title}
                    className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-sm hover:-translate-y-1 transition-all duration-200"
                  >
                    <div className="flex justify-between items-center mb-5">
                      <p className="text-sm font-medium text-slate-500">
                        {stat.title}
                      </p>
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold ${stat.color}`}
                      >
                        {stat.icon}
                      </div>
                    </div>
                    <h3 className="text-3xl font-bold text-slate-800">
                      {overviewLoading ? "..." : stat.value}
                    </h3>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    Today's Attendance
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Your daily attendance information
                  </p>
                </div>
                <div className="w-11 h-11 bg-blue-50 text-blue-700 rounded-xl flex items-center justify-center text-xs font-semibold">
                  TODAY
                </div>
              </div>

              {attendanceActionMessage && (
                <p className="text-green-700 bg-green-50 border border-green-100 px-4 py-3 rounded-lg mb-4 text-sm">
                  {attendanceActionMessage}
                </p>
              )}

              {attendanceActionError && (
                <p className="text-red-600 bg-red-50 border border-red-100 px-4 py-3 rounded-lg mb-4 text-sm">
                  {attendanceActionError}
                </p>
              )}

              <div className="flex flex-wrap gap-3 mb-6">
                {!todayAttendance?.checkIn && (
                  <button
                    onClick={() => handleAttendanceAction("check-in")}
                    disabled={attendanceActionLoading}
                    className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-semibold text-sm hover:bg-emerald-700 transition shadow-sm shadow-emerald-100 disabled:bg-gray-400"
                  >
                    {attendanceActionLoading ? "Processing..." : "✓ Check In"}
                  </button>
                )}

                {todayAttendance?.checkIn && !todayAttendance?.checkOut && (
                  <button
                    onClick={() => handleAttendanceAction("check-out")}
                    disabled={attendanceActionLoading}
                    className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold text-sm hover:bg-blue-700 transition shadow-sm shadow-blue-100 disabled:bg-gray-400"
                  >
                    {attendanceActionLoading ? "Processing..." : "↗ Check Out"}
                  </button>
                )}

                {todayAttendance?.checkOut && (
                  <p className="text-emerald-700 bg-emerald-50 border border-emerald-100 px-5 py-3 rounded-xl font-medium text-sm">
                    ✓ Attendance completed for today.
                  </p>
                )}
              </div>

              {attendanceLoading ? (
                <p className="text-slate-500 text-sm">
                  Loading today's attendance...
                </p>
              ) : attendanceError ? (
                <p className="text-red-600 text-sm">{attendanceError}</p>
              ) : todayAttendance ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
                    <p className="text-xs text-slate-500 font-medium mb-2">
                      CHECK IN
                    </p>
                    <p className="text-xl font-bold text-slate-800">
                      {formatTime(todayAttendance.checkIn)}
                    </p>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
                    <p className="text-xs text-slate-500 font-medium mb-2">
                      CHECK OUT
                    </p>
                    <p className="text-xl font-bold text-slate-800">
                      {formatTime(todayAttendance.checkOut)}
                    </p>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
                    <p className="text-xs text-slate-500 font-medium mb-3">
                      STATUS
                    </p>
                    <AttendanceStatusBadge
                      status={todayAttendance.attendanceStatus}
                    />
                  </div>
                </div>
              ) : (
                <p className="text-slate-500 text-sm bg-slate-50 rounded-xl p-5">
                  No attendance record found for today.
                </p>
              )}
            </div>

            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
              <div className="flex justify-between items-center mb-5">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    Recent Leave Requests
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Your latest leave applications
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("Leave Request")}
                  className="text-sm font-semibold text-blue-600 hover:text-blue-800"
                >
                  View All →
                </button>
              </div>

              {leaveLoading ? (
                <p className="text-slate-500 text-sm py-5">
                  Loading leave requests...
                </p>
              ) : leaveRequests.length === 0 ? (
                <p className="text-slate-500 text-sm py-5">
                  No leave requests found.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 uppercase tracking-wide text-xs">
                      <tr>
                        <th className="px-5 py-4 font-semibold">Leave ID</th>
                        <th className="px-5 py-4 font-semibold">Leave Type</th>
                        <th className="px-5 py-4 font-semibold">From Date</th>
                        <th className="px-5 py-4 font-semibold">To Date</th>
                        <th className="px-5 py-4 font-semibold">Reason</th>
                        <th className="px-5 py-4 font-semibold">Status</th>
                        <th className="px-5 py-4 font-semibold">Approved By</th>
                        <th className="px-5 py-4 font-semibold">Remarks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {leaveRequests.slice(0, 5).map((leave) => (
                        <tr key={leave.leaveId} className="hover:bg-slate-50">
                          <td className="px-5 py-4">{leave.leaveId}</td>
                          <td className="px-5 py-4">
                            {leave.leaveTypeName || "-"}
                          </td>
                          <td className="px-5 py-4">
                            {formatDate(leave.fromDate)}
                          </td>
                          <td className="px-5 py-4">
                            {formatDate(leave.toDate)}
                          </td>
                          <td className="px-5 py-4">{leave.reason || "-"}</td>
                          <td className="px-5 py-4">
                            <StatusBadge status={leave.status} />
                          </td>
                          <td className="px-5 py-4">
                            {leave.approvedBy || "-"}
                          </td>
                          <td className="px-5 py-4">{leave.remarks || "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "My Profile" && (
          <div className="bg-white rounded-xl p-6 md:p-8 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-4 mb-8 pb-6 border-b border-slate-100">
              <div className="w-16 h-16 rounded-xl bg-blue-600 text-white text-lg font-bold flex items-center justify-center shadow-sm">
                HR
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800">
                  Employee Profile
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Your personal and employment information
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-7">
              <ProfileItem
                label="Employee Name"
                value={employee.employeeName}
              />
              <ProfileItem
                label="Employee Code"
                value={employee.employeeCode}
              />
              <ProfileItem
                label="Department ID"
                value={employee.departmentId}
              />
              <ProfileItem
                label="Designation ID"
                value={employee.designationId}
              />
              <ProfileItem label="Email" value={employee.email} />
              <ProfileItem label="Phone" value={employee.phone} />
              <ProfileItem
                label="Joining Date"
                value={formatDate(employee.joiningDate)}
              />
              <ProfileItem label="Salary" value={`₹${employee.salary}`} />
              <ProfileItem
                label="Status"
                value={employee.isActive ? "Active" : "Inactive"}
              />
            </div>
          </div>
        )}

        {activeTab === "Attendance" && (
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-7">
              <div>
                <h3 className="text-xl font-bold text-slate-800">
                  My Attendance
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Your attendance history
                </p>
              </div>

              <button
                onClick={() =>
                  fetchEmployeeAttendance(employee.employeeId, attendancePage)
                }
                disabled={attendanceLoading}
                className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition disabled:bg-gray-400"
              >
                {attendanceLoading ? "Refreshing..." : "↻ Refresh"}
              </button>
            </div>

            {attendanceError && (
              <p className="text-red-600 bg-red-50 p-4 rounded-lg mb-4">
                {attendanceError}
              </p>
            )}

            {attendanceLoading ? (
              <p className="text-slate-500 py-8 text-center">
                Loading attendance records...
              </p>
            ) : employeeAttendance.length === 0 ? (
              <p className="text-slate-500 py-8 text-center">
                No attendance records found.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-500 uppercase tracking-wide text-xs">
                    <tr>
                      <th className="px-5 py-4">Date</th>
                      <th className="px-5 py-4">Check In</th>
                      <th className="px-5 py-4">Check Out</th>
                      <th className="px-5 py-4">Working Hours</th>
                      <th className="px-5 py-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {employeeAttendance.map((record, index) => (
                      <tr key={`${record.workDate}-${index}`}>
                        <td className="px-5 py-4">
                          {formatDate(record.workDate)}
                        </td>
                        <td className="px-5 py-4">
                          {formatTime(record.checkIn)}
                        </td>
                        <td className="px-5 py-4">
                          {formatTime(record.checkOut)}
                        </td>
                        <td className="px-5 py-4">
                          {formatWorkingMinutes(record.workingMinutes)}
                        </td>
                        <td className="px-5 py-4">
                          <AttendanceStatusBadge
                            status={record.attendanceStatus}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex justify-between items-center mt-7 pt-5 border-t border-slate-100">
              <button
                onClick={() =>
                  setAttendancePage((page) => Math.max(1, page - 1))
                }
                disabled={attendancePage <= 1 || attendanceLoading}
                className="px-5 py-2.5 rounded-lg border border-slate-200 text-sm font-medium disabled:opacity-40"
              >
                ← Previous
              </button>

              <span className="text-sm text-slate-500">
                Page {attendancePage} of {attendanceTotalPages}
              </span>

              <button
                onClick={() => setAttendancePage((page) => page + 1)}
                disabled={
                  attendancePage >= attendanceTotalPages || attendanceLoading
                }
                className="px-5 py-2.5 rounded-lg border border-slate-200 text-sm font-medium disabled:opacity-40"
              >
                Next →
              </button>
            </div>
          </div>
        )}

        {activeTab === "Leave Request" && (
          <div className="space-y-7">
            <div className="bg-white rounded-xl p-6 md:p-8 max-w-3xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-4 mb-7 pb-5 border-b border-slate-100">
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center text-sm font-bold">
                  LV
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-800">
                    Apply for Leave
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Submit a new leave application
                  </p>
                </div>
              </div>

              {leaveMessage && (
                <p className="text-green-700 bg-green-50 border border-green-100 p-3 rounded-lg mb-5 text-sm">
                  {leaveMessage}
                </p>
              )}
              {leaveError && (
                <p className="text-red-600 bg-red-50 border border-red-100 p-3 rounded-lg mb-5 text-sm">
                  {leaveError}
                </p>
              )}

              <form onSubmit={handleLeaveSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Leave Type
                  </label>
                  <select
                    value={leaveForm.leaveTypeId}
                    onChange={(e) =>
                      setLeaveForm({
                        ...leaveForm,
                        leaveTypeId: e.target.value,
                      })
                    }
                    className="w-full border border-slate-200 rounded-xl p-3.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white"
                    required
                    disabled={leaveTypesLoading || leaveTypes.length === 0}
                  >
                    <option value="">
                      {leaveTypesLoading
                        ? "Loading leave types..."
                        : "Select leave type"}
                    </option>
                    {leaveTypes.map((type) => (
                      <option
                        key={type.leaveTypeId}
                        value={String(type.leaveTypeId)}
                      >
                        {type.leaveTypeName}
                      </option>
                    ))}
                  </select>
                  {leaveTypesError && (
                    <p className="text-red-600 text-sm mt-2">
                      {leaveTypesError}
                    </p>
                  )}
                  {!leaveTypesLoading &&
                    !leaveTypesError &&
                    leaveTypes.length === 0 && (
                      <p className="text-amber-600 text-sm mt-2">
                        No leave types are available.
                      </p>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      From Date
                    </label>
                    <input
                      type="date"
                      required
                      value={leaveForm.fromDate}
                      onChange={(e) =>
                        setLeaveForm({ ...leaveForm, fromDate: e.target.value })
                      }
                      className="w-full border border-slate-200 rounded-xl p-3.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      To Date
                    </label>
                    <input
                      type="date"
                      required
                      min={leaveForm.fromDate || undefined}
                      value={leaveForm.toDate}
                      onChange={(e) =>
                        setLeaveForm({ ...leaveForm, toDate: e.target.value })
                      }
                      className="w-full border border-slate-200 rounded-xl p-3.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Reason
                  </label>
                  <textarea
                    rows="4"
                    required
                    value={leaveForm.reason}
                    onChange={(e) =>
                      setLeaveForm({ ...leaveForm, reason: e.target.value })
                    }
                    placeholder="Enter reason for leave"
                    className="w-full border border-slate-200 rounded-xl p-3.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingLeave}
                  className="bg-blue-600 text-white px-7 py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 transition shadow-sm shadow-blue-100 disabled:bg-gray-400"
                >
                  {submittingLeave ? "Submitting..." : "Submit Leave Request →"}
                </button>
              </form>
            </div>

            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-800">
                    My Leave Requests
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Track your leave applications
                  </p>
                </div>
                <button
                  onClick={() => fetchLeaveRequests(employee.employeeId)}
                  disabled={leaveLoading}
                  className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition disabled:bg-gray-400"
                >
                  {leaveLoading ? "Refreshing..." : "↻ Refresh"}
                </button>
              </div>

              {leaveLoading ? (
                <p className="text-slate-500 py-8 text-center">
                  Loading leave requests...
                </p>
              ) : leaveRequests.length === 0 ? (
                <p className="text-slate-500 py-8 text-center">
                  You have not submitted any leave requests.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 uppercase tracking-wide text-xs">
                      <tr>
                        <th className="px-5 py-4">Leave ID</th>
                        <th className="px-5 py-4">Leave Type</th>
                        <th className="px-5 py-4">From Date</th>
                        <th className="px-5 py-4">To Date</th>
                        <th className="px-5 py-4">Reason</th>
                        <th className="px-5 py-4">Status</th>
                        <th className="px-5 py-4">Approved By</th>
                        <th className="px-5 py-4">Remarks</th>
                        <th className="px-5 py-4">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {leaveRequests.map((leave) => (
                        <tr key={leave.leaveId} className="hover:bg-slate-50">
                          <td className="px-5 py-4 font-medium text-slate-700">
                            {leave.leaveId}
                          </td>
                          <td className="px-5 py-4">
                            {leave.leaveTypeName || "-"}
                          </td>
                          <td className="px-5 py-4">
                            {formatDate(leave.fromDate)}
                          </td>
                          <td className="px-5 py-4">
                            {formatDate(leave.toDate)}
                          </td>
                          <td className="px-5 py-4">{leave.reason || "-"}</td>
                          <td className="px-5 py-4">
                            <StatusBadge status={leave.status} />
                          </td>
                          <td className="px-5 py-4">
                            {leave.approvedBy || "-"}
                          </td>
                          <td className="px-5 py-4">{leave.remarks || "-"}</td>
                          <td className="px-5 py-4">
                            {leave.status?.toLowerCase() === "pending" ? (
                              <button
                                onClick={() => handleCancelLeave(leave.leaveId)}
                                disabled={cancellingLeaveId === leave.leaveId}
                                className="px-4 py-2 bg-red-50 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-100 transition disabled:opacity-50"
                              >
                                {cancellingLeaveId === leave.leaveId
                                  ? "Cancelling..."
                                  : "Cancel"}
                              </button>
                            ) : (
                              <span className="text-slate-400 text-xs">
                                No action
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function getErrorMessage(err, fallback) {
  const data = err.response?.data;

  if (typeof data === "string") return data;
  if (data?.message) return data.message;
  if (data?.title) return data.title;

  return fallback;
}

function formatDate(date) {
  return date ? String(date).split("T")[0] : "-";
}

function getTodayDate() {
  const today = new Date();

  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
}

function formatTime(time) {
  if (!time) return "-";

  const match = String(time).match(/^(\d{1,2}):(\d{2})/);
  if (!match) return String(time);

  const hours = Number(match[1]);
  const period = hours >= 12 ? "PM" : "AM";

  return `${String(hours % 12 || 12).padStart(2, "0")}:${match[2]} ${period}`;
}

function formatWorkingMinutes(minutes) {
  if (minutes === null || minutes === undefined || minutes === "") return "-";

  const total = Number(minutes);
  if (!Number.isFinite(total)) return "-";

  const hours = Math.floor(total / 60);
  const remaining = total % 60;

  if (!hours) return `${remaining} mins`;
  if (!remaining) return `${hours} hrs`;

  return `${hours} hrs ${remaining} mins`;
}

function StatusBadge({ status }) {
  const styles = {
    approved: "bg-emerald-50 text-emerald-700 border-emerald-100",
    pending: "bg-amber-50 text-amber-700 border-amber-100",
    rejected: "bg-red-50 text-red-700 border-red-100",
    cancelled: "bg-slate-100 text-slate-600 border-slate-200",
  };

  const color =
    styles[status?.toLowerCase()] ||
    "bg-slate-100 text-slate-600 border-slate-200";

  return (
    <span
      className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold border ${color}`}
    >
      {status || "Unknown"}
    </span>
  );
}

function AttendanceStatusBadge({ status }) {
  const styles = {
    present: "bg-emerald-50 text-emerald-700 border-emerald-100",
    absent: "bg-red-50 text-red-700 border-red-100",
    late: "bg-amber-50 text-amber-700 border-amber-100",
  };

  const color =
    styles[status?.toLowerCase()] ||
    "bg-slate-100 text-slate-600 border-slate-200";

  return (
    <span
      className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold border ${color}`}
    >
      {status || "Unknown"}
    </span>
  );
}

function ProfileItem({ label, value }) {
  return (
    <div className="border-b border-slate-100 pb-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="font-semibold mt-2 text-slate-800">{value ?? "-"}</p>
    </div>
  );
}

export default EmployeeDashboard;
