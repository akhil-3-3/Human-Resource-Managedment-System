import { useEffect, useState } from "react";
import api from "../Services/api";

function LeaveRequests() {
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [processingId, setProcessingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [departments, setDepartments] = useState([]);
  const [status, setStatus] = useState("");

  const [employeeId, setEmployeeId] = useState("");
  const [searchMode, setSearchMode] = useState("all");

  const [remarks, setRemarks] = useState({});

  const [statusCounts, setStatusCounts] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
  });

  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const getDepartments = async () => {
    try {
      const response = await api.get("/api/Department");
      setDepartments(response.data || []);
    } catch (err) {
      console.error("Failed to load departments:", err.response?.data || err);
    }
  };

  const getStatusCounts = async () => {
    try {
      const [pending, approved, rejected] = await Promise.all([
        api.get("/api/LeaveRequests/status-count", {
          params: { status: "Pending" },
        }),
        api.get("/api/LeaveRequests/status-count", {
          params: { status: "Approved" },
        }),
        api.get("/api/LeaveRequests/status-count", {
          params: { status: "Rejected" },
        }),
      ]);

      setStatusCounts({
        pending: pending.data,
        approved: approved.data,
        rejected: rejected.data,
      });
    } catch (err) {
      console.error("Failed to load leave request counts:", err);
    }
  };

  const getLeaveRequests = async (page = 1, size = pageSize, filters = {}) => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");
      setSearchMode("all");

      const response = await api.get("/api/LeaveRequests/filter", {
        params: {
          fromDate: filters.fromDate ?? (fromDate || undefined),
          toDate: filters.toDate ?? (toDate || undefined),
          departmentId: filters.departmentId ?? (departmentId || undefined),
          status: filters.status ?? (status || undefined),
          pageNumber: page,
          pageSize: size,
        },
      });

      const result = response.data;

      setLeaveRequests(result.data || []);
      setPageNumber(result.pageNumber);
      setPageSize(result.pageSize);
      setTotalRecords(result.totalRecords);
      setTotalPages(result.totalPages);
    } catch (err) {
      console.error("Get leave requests error:", err.response?.data || err);

      setError(err.response?.data?.message || "Failed to load leave requests.");
    } finally {
      setLoading(false);
    }
  };

  const getEmployeeLeaveRequests = async () => {
    if (!employeeId || Number(employeeId) <= 0) {
      setError("Please enter a valid Employee ID.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");
      setSearchMode("employee");

      const response = await api.get("/api/LeaveRequests", {
        params: {
          employeeId: Number(employeeId),
        },
      });

      setLeaveRequests(response.data || []);
      setPageNumber(1);
      setTotalPages(1);
      setTotalRecords(response.data?.length || 0);
    } catch (err) {
      console.error(
        "Employee leave requests error:",
        err.response?.data || err,
      );

      setError(
        err.response?.data?.message ||
          "Failed to load employee leave requests.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages || loading) return;

    getLeaveRequests(page, pageSize);
  };

  const handlePageSizeChange = (e) => {
    const newSize = Number(e.target.value);

    setPageSize(newSize);
    getLeaveRequests(1, newSize);
  };

  const updateLeaveStatus = async (leaveId, newStatus) => {
    try {
      setError("");
      setSuccess("");
      setProcessingId(leaveId);

      await api.put("/api/LeaveRequests/approve", null, {
        params: {
          LeaveId: leaveId,
          status: newStatus,
          Remarks: remarks[leaveId] || "",
        },
      });

      setSuccess(`Leave request ${newStatus.toLowerCase()} successfully.`);

      setRemarks((prev) => {
        const updatedRemarks = { ...prev };
        delete updatedRemarks[leaveId];
        return updatedRemarks;
      });

      if (searchMode === "employee") {
        await getEmployeeLeaveRequests();
      } else {
        await getLeaveRequests(pageNumber, pageSize);
      }

      await getStatusCounts();
    } catch (err) {
      console.error("Leave approval error:", err.response?.data || err);

      const responseData = err.response?.data;

      setError(
        typeof responseData === "string"
          ? responseData
          : responseData?.message ||
              responseData?.Message ||
              `Failed to ${newStatus.toLowerCase()} leave request.`,
      );
    } finally {
      setProcessingId(null);
    }
  };

  const loadAllRequests = async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");
      setSearchMode("all");

      const response = await api.get("/api/LeaveRequests/filter", {
        params: {
          pageNumber: 1,
          pageSize,
        },
      });

      const result = response.data;

      setLeaveRequests(result.data || []);
      setPageNumber(result.pageNumber);
      setPageSize(result.pageSize);
      setTotalRecords(result.totalRecords);
      setTotalPages(result.totalPages);
    } catch (err) {
      console.error("Load all requests error:", err.response?.data || err);

      setError(err.response?.data?.message || "Failed to load leave requests.");
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setFromDate("");
    setToDate("");
    setDepartmentId("");
    setStatus("");
    setEmployeeId("");
    setRemarks({});
    setSearchMode("all");

    getLeaveRequests(1, pageSize, {
      fromDate: "",
      toDate: "",
      departmentId: "",
      status: "",
    });
  };

  useEffect(() => {
    getLeaveRequests(1, 10);
    getStatusCounts();
    getDepartments();
  }, []);

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusStyle = (requestStatus) => {
    switch (requestStatus?.toLowerCase()) {
      case "approved":
        return "bg-green-100 text-green-700";

      case "rejected":
        return "bg-red-100 text-red-700";

      case "pending":
        return "bg-yellow-100 text-yellow-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Leave Requests</h1>

        <p className="mt-1 text-sm text-gray-500">
          Manage employee leave applications and approvals.
        </p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-yellow-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Pending Requests</p>
          <h2 className="mt-2 text-3xl font-bold text-yellow-600">
            {statusCounts.pending}
          </h2>
        </div>

        <div className="rounded-xl border border-green-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Approved Requests</p>
          <h2 className="mt-2 text-3xl font-bold text-green-600">
            {statusCounts.approved}
          </h2>
        </div>

        <div className="rounded-xl border border-red-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Rejected Requests</p>
          <h2 className="mt-2 text-3xl font-bold text-red-600">
            {statusCounts.rejected}
          </h2>
        </div>
      </div>

      <div className="mb-5 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 font-semibold text-gray-800">Search by Employee</h2>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="number"
            min="1"
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
            placeholder="Enter Employee ID"
            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 sm:max-w-xs"
          />

          <button
            onClick={getEmployeeLeaveRequests}
            disabled={loading}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Search Employee
          </button>

          <button
            onClick={clearFilters}
            disabled={loading}
            className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
          >
            View All Requests
          </button>
        </div>
      </div>

      <div className="mb-5 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="font-semibold text-gray-800">Filter Leave Requests</h2>

          <p className="text-xs text-gray-500">
            Filter by date, department and request status.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600">
              From Date
            </label>

            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600">
              To Date
            </label>

            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600">
              Department
            </label>

            <select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="">All Departments</option>

              {departments.map((department) => (
                <option
                  key={department.departmentId}
                  value={department.departmentId}
                >
                  {department.departmentName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600">
              Status
            </label>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            onClick={() => getLeaveRequests(1, pageSize)}
            disabled={loading}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Apply Filters
          </button>

          <button
            onClick={clearFilters}
            disabled={loading}
            className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-gray-200 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-gray-800">
              Employee Leave Applications
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {searchMode === "employee"
                ? `${totalRecords} request(s) found`
                : `${totalRecords} total request(s) found`}
            </p>
          </div>

          <button
            onClick={() =>
              searchMode === "employee"
                ? getEmployeeLeaveRequests()
                : getLeaveRequests(pageNumber, pageSize)
            }
            disabled={loading}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Loading leave requests...
          </div>
        ) : leaveRequests.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-medium text-gray-600">
              No leave requests found.
            </p>

            <p className="mt-1 text-sm text-gray-400">
              Try changing your filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Employee</th>
                  <th className="px-5 py-4">Department</th>
                  <th className="px-5 py-4">Leave Type</th>
                  <th className="px-5 py-4">From Date</th>
                  <th className="px-5 py-4">To Date</th>
                  <th className="px-5 py-4">Reason</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Remarks</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {leaveRequests.map((request) => (
                  <tr
                    key={request.leaveId}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-800">
                        {request.employeeCode}
                      </p>

                      <p className="text-xs text-gray-500">
                        ID: {request.employeeId}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {request.departmentName}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {request.leaveTypeName}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                      {formatDate(request.fromDate)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                      {formatDate(request.toDate)}
                    </td>

                    <td className="max-w-[180px] px-5 py-4 text-gray-600">
                      <p className="line-clamp-2">{request.reason}</p>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(request.status)}`}
                      >
                        {request.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      {request.status?.toLowerCase() === "pending" ? (
                        <input
                          type="text"
                          value={remarks[request.leaveId] || ""}
                          onChange={(e) =>
                            setRemarks((prev) => ({
                              ...prev,
                              [request.leaveId]: e.target.value,
                            }))
                          }
                          placeholder="Add remarks"
                          className="w-36 rounded-lg border border-gray-300 px-3 py-2 text-xs outline-none focus:border-blue-500"
                        />
                      ) : (
                        <span className="text-xs text-gray-500">
                          {request.remarks || "-"}
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      {request.status?.toLowerCase() === "pending" ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() =>
                              updateLeaveStatus(request.leaveId, "Approved")
                            }
                            disabled={processingId === request.leaveId}
                            className="rounded-lg bg-green-600 px-3 py-2 text-xs font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {processingId === request.leaveId
                              ? "Processing..."
                              : "Approve"}
                          </button>

                          <button
                            onClick={() =>
                              updateLeaveStatus(request.leaveId, "Rejected")
                            }
                            disabled={processingId === request.leaveId}
                            className="rounded-lg bg-red-600 px-3 py-2 text-xs font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {processingId === request.leaveId
                              ? "Processing..."
                              : "Reject"}
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">Completed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {searchMode === "all" && !loading && totalRecords > 0 && (
          <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-200 px-5 py-4 sm:flex-row">
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-sm text-gray-600">
                Showing{" "}
                <span className="font-semibold">
                  {(pageNumber - 1) * pageSize + 1}
                </span>{" "}
                to{" "}
                <span className="font-semibold">
                  {Math.min(pageNumber * pageSize, totalRecords)}
                </span>{" "}
                of <span className="font-semibold">{totalRecords}</span> records
              </p>

              <select
                value={pageSize}
                onChange={handlePageSizeChange}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              >
                <option value={5}>5 per page</option>
                <option value={10}>10 per page</option>
                <option value={20}>20 per page</option>
                <option value={50}>50 per page</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-1">
              <button
                onClick={() => handlePageChange(1)}
                disabled={pageNumber === 1 || loading}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                First
              </button>

              <button
                onClick={() => handlePageChange(pageNumber - 1)}
                disabled={pageNumber === 1 || loading}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1)
                .filter(
                  (page) =>
                    page === 1 ||
                    page === totalPages ||
                    Math.abs(page - pageNumber) <= 1,
                )
                .map((page, index, pages) => (
                  <div key={page} className="flex items-center gap-1">
                    {index > 0 && pages[index - 1] !== page - 1 && (
                      <span className="px-1 text-gray-400">...</span>
                    )}

                    <button
                      onClick={() => handlePageChange(page)}
                      disabled={loading}
                      className={`min-w-9 rounded-lg px-3 py-2 text-sm font-medium ${
                        pageNumber === page
                          ? "bg-blue-600 text-white"
                          : "border border-gray-300 text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      {page}
                    </button>
                  </div>
                ))}

              <button
                onClick={() => handlePageChange(pageNumber + 1)}
                disabled={pageNumber === totalPages || loading}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>

              <button
                onClick={() => handlePageChange(totalPages)}
                disabled={pageNumber === totalPages || loading}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Last
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default LeaveRequests;
