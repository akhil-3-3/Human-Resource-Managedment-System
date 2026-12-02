import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Employees() {
  const navigate = useNavigate();

  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);

  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("ASC");
  const [departmentId, setDepartmentId] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [pageError, setPageError] = useState("");
  const [formError, setFormError] = useState("");

  const pageSize = 5;

  const initialForm = {
    employeeId: 0,
    departmentId: "",
    designationId: "",
    employeeCode: "",
    employeeName: "",
    email: "",
    phone: "",
    joiningDate: "",
    basic: "",
    hra: "",
    allowance: "",
    isActive: true,
  };

  const [form, setForm] = useState(initialForm);


  const checkUserRole = async () => {
    try {
      const response = await api.get("/api/Employee/me");
      setIsAdmin(response.data.isAdmin === true);
    } catch (error) {
      console.error("Role check failed:", error);
      setIsAdmin(false);
    } finally {
      setCheckingRole(false);
    }
  };


  const getDepartments = async () => {
    try {
      const response = await api.get(
        "/api/Department/departments-with-designations",
      );

      const departmentData = response.data;

      if (Array.isArray(departmentData)) {
        const mappedDepartments = departmentData.map((department) => ({
          departmentId: department.departmentId ?? department.DepartmentId,
          departmentName:
            department.departmentName ?? department.DepartmentName,
          designations: (
            department.designations ??
            department.Designations ??
            []
          ).map((designation) => ({
            designationId:
              designation.designationId ?? designation.DesignationId,
            designationName:
              designation.designationName ?? designation.DesignationName,
          })),
        }));

        setDepartments(mappedDepartments);
        return mappedDepartments;
      }

      setDepartments([]);
      return [];
    } catch (error) {
      console.error("Failed to fetch departments:", error);
      setDepartments([]);
      return [];
    }
  };


  const getEmployees = async () => {
    try {
      setLoading(true);
      setPageError("");

      const response = await api.get("/api/Employee/search", {
        params: {
          search,
          sortOrder,
          pageNumber: currentPage,
          pageSize,
          departmentId: departmentId || undefined,
        },
      });

      setEmployees(
        Array.isArray(response.data)
          ? response.data
          : response.data?.data || [],
      );
    } catch (error) {
      console.error("Failed to fetch employees:", error);
      setPageError("Failed to load employees.");
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    checkUserRole();
    getDepartments();
  }, []);

  useEffect(() => {
    getEmployees();
  }, [search, sortOrder, departmentId, currentPage]);


  const handleSearch = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };


  const handleSort = (e) => {
    setSortOrder(e.target.value);
    setCurrentPage(1);
  };


  const handleDepartmentFilter = (e) => {
    setDepartmentId(e.target.value);
    setCurrentPage(1);
  };


  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };


  const handleAdd = () => {
    if (!isAdmin) return;

    setForm(initialForm);
    setDesignations([]);
    setIsEditing(false);
    setFormError("");
    setShowForm(true);
  };


  const handleDepartmentChange = (e) => {
    const selectedDepartmentId = e.target.value;

    const selectedDepartment = departments.find(
      (department) =>
        String(department.departmentId) === String(selectedDepartmentId),
    );

    setDesignations(selectedDepartment?.designations || []);

    setForm((prev) => ({
      ...prev,
      departmentId: selectedDepartmentId,
      designationId: "",
    }));
  };


  const handleEdit = async (employeeId) => {
    if (!isAdmin) return;

    try {
      setFormError("");
      setPageError("");

      const response = await api.get(`/api/Employee/${employeeId}`);
      const employee = response.data;

      const departmentList =
        departments.length > 0 ? departments : await getDepartments();

      const employeeDepartmentId =
        employee.departmentId ?? employee.DepartmentId;

      const designationId = employee.designationId ?? employee.DesignationId;

      const selectedDepartment = departmentList.find(
        (department) =>
          Number(department.departmentId) === Number(employeeDepartmentId),
      );

      const departmentDesignations = selectedDepartment?.designations || [];

      setDesignations(departmentDesignations);

      setForm({
        employeeId: employee.employeeId ?? employee.EmployeeId,
        departmentId: String(employeeDepartmentId ?? ""),
        designationId: String(designationId ?? ""),
        employeeCode: employee.employeeCode ?? employee.EmployeeCode ?? "",
        employeeName: employee.employeeName ?? employee.EmployeeName ?? "",
        email: employee.email ?? employee.Email ?? "",
        phone: employee.phone ?? employee.Phone ?? "",
        joiningDate: (employee.joiningDate ?? employee.JoiningDate ?? "").split(
          "T",
        )[0],
        basic: employee.basic ?? employee.Basic ?? "",
        hra: employee.hra ?? employee.HRA ?? "",
        allowance: employee.allowance ?? employee.Allowance ?? "",
        isActive: employee.isActive ?? employee.IsActive ?? true,
      });

      setIsEditing(true);
      setShowForm(true);
    } catch (error) {
      console.error("Failed to fetch employee:", error);
      setPageError("Failed to load employee details.");
    }
  };


  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAdmin) return;

    try {
      setSaving(true);
      setFormError("");

      const employeeData = {
        departmentId: Number(form.departmentId),
        designationId: Number(form.designationId),
        employeeCode: isEditing ? form.employeeCode : "",
        employeeName: form.employeeName,
        email: form.email,
        phone: form.phone,
        joiningDate: form.joiningDate,
        salary: Number(form.basic) + Number(form.hra) + Number(form.allowance),
        basic: Number(form.basic),
        hra: Number(form.hra),
        allowance: Number(form.allowance),
        isActive: form.isActive,
      };

      if (isEditing) {
        await api.put(
          `/api/Employee?EmployeeId=${form.employeeId}`,
          employeeData,
        );
      } else {
        await api.post("/api/Employee", employeeData);
      }

      setShowForm(false);
      setForm(initialForm);
      setDesignations([]);
      setFormError("");

      await getEmployees();
    } catch (error) {
      console.error("Save employee error:", error);
      console.error("Backend response:", error.response?.data);

      setFormError(
        error.response?.data?.message ||
          error.response?.data?.title ||
          "Failed to save employee.",
      );
    } finally {
      setSaving(false);
    }
  };


  const handleDelete = async (employeeId) => {
    if (!isAdmin) return;

    if (!window.confirm("Are you sure you want to delete this employee?")) {
      return;
    }

    try {
      setPageError("");

      await api.delete(`/api/Employee/${employeeId}`);

      await getEmployees();
    } catch (error) {
      console.error("Delete employee error:", error);

      setPageError(
        error.response?.data?.message || "Failed to delete employee.",
      );
    }
  };


  const handleCloseForm = () => {
    setShowForm(false);
    setForm(initialForm);
    setDesignations([]);
    setFormError("");
  };


  const handlePageChange = (page) => {
    if (page < 1) return;
    setCurrentPage(page);
  };


  const getDepartmentName = (employee) => {
    if (employee.departmentName || employee.DepartmentName) {
      return employee.departmentName || employee.DepartmentName;
    }

    const employeeDepartmentId = employee.departmentId ?? employee.DepartmentId;

    const department = departments.find(
      (item) => Number(item.departmentId) === Number(employeeDepartmentId),
    );

    return department?.departmentName || "N/A";
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="max-w-7xl mx-auto">

        <div className="mb-7">
         

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-800">Employees</h1>

              <p className="text-sm text-slate-500 mt-1">
                Manage and view all employees
              </p>
            </div>

            {isAdmin && !checkingRole && (
              <button
                onClick={handleAdd}
                className="bg-blue-700 hover:bg-blue-800 text-white px-5 py-3 rounded-lg text-sm font-semibold"
              >
                + Add Employee
              </button>
            )}
          </div>
        </div>


        {pageError && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-3 mb-5 text-sm">
            {pageError}
          </div>
        )}


        <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">

            <input
              type="text"
              placeholder="Search employees..."
              value={search}
              onChange={handleSearch}
              className="flex-1 border border-slate-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-600"
            />


            <select
              value={sortOrder}
              onChange={handleSort}
              className="border border-slate-300 rounded-lg px-4 py-3 text-sm bg-white"
            >
              <option value="ASC">Ascending</option>
              <option value="DESC">Descending</option>
            </select>


            <select
              value={departmentId}
              onChange={handleDepartmentFilter}
              className="border border-slate-300 rounded-lg px-4 py-3 text-sm bg-white"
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
        </div>


        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs text-slate-500 uppercase">
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Employee Code</th>
                  <th className="px-6 py-4">Employee Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Phone</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Salary</th>
                  <th className="px-6 py-4">Status</th>

                  {isAdmin && (
                    <th className="px-6 py-4 text-center">Actions</th>
                  )}
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={isAdmin ? 9 : 8}
                      className="text-center py-10 text-slate-500"
                    >
                      Loading employees...
                    </td>
                  </tr>
                ) : employees.length > 0 ? (
                  employees.map((employee) => (
                    <tr
                      key={employee.employeeId ?? employee.EmployeeId}
                      className="border-t border-slate-100 hover:bg-slate-50"
                    >
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {employee.employeeId ?? employee.EmployeeId}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {employee.employeeCode ?? employee.EmployeeCode}
                      </td>

                      <td className="px-6 py-4 text-sm font-medium text-slate-800">
                        {employee.employeeName ?? employee.EmployeeName}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {employee.email ?? employee.Email}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {employee.phone ?? employee.Phone}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {getDepartmentName(employee)}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        ₹{employee.salary ?? employee.Salary}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            (employee.isActive ?? employee.IsActive)
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {(employee.isActive ?? employee.IsActive)
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </td>

                      {isAdmin && (
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-3">
                            <button
                              onClick={() =>
                                handleEdit(
                                  employee.employeeId ?? employee.EmployeeId,
                                )
                              }
                              className="text-blue-600 hover:text-blue-800 text-sm font-semibold"
                            >
                              Edit
                            </button>

                            <button
                              onClick={() =>
                                handleDelete(
                                  employee.employeeId ?? employee.EmployeeId,
                                )
                              }
                              className="text-red-600 hover:text-red-800 text-sm font-semibold"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={isAdmin ? 9 : 8}
                      className="text-center py-10 text-sm text-slate-400"
                    >
                      No employees found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>


          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1 || loading}
              className="px-4 py-2 text-sm border border-slate-300 rounded-lg disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-sm text-slate-500">Page {currentPage}</span>

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={employees.length < pageSize || loading}
              className="px-4 py-2 text-sm border border-slate-300 rounded-lg disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>


      {showForm && isAdmin && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">

            <div className="flex items-center justify-between p-6 border-b border-slate-200">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  {isEditing ? "Update Employee" : "Add Employee"}
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  Enter employee information
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseForm}
                className="text-slate-400 hover:text-slate-700 text-2xl"
              >
                ×
              </button>
            </div>


            <form onSubmit={handleSubmit} className="p-6">
              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-3 mb-5 text-sm">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                {isEditing && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Employee Code
                    </label>

                    <input
                      type="text"
                      value={form.employeeCode}
                      disabled
                      className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm bg-slate-100"
                    />
                  </div>
                )}


                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Employee Name
                  </label>

                  <input
                    type="text"
                    name="employeeName"
                    value={form.employeeName}
                    onChange={handleChange}
                    required
                    placeholder="Enter employee name"
                    className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm"
                  />
                </div>


                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Email
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    placeholder="employee@gmail.com"
                    className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm"
                  />
                </div>


                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Phone
                  </label>

                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    required
                    placeholder="Enter phone number"
                    className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm"
                  />
                </div>


                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Department
                  </label>

                  <select
                    name="departmentId"
                    value={form.departmentId}
                    onChange={handleDepartmentChange}
                    required
                    className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm bg-white"
                  >
                    <option value="">Select Department</option>

                    {departments.map((department) => (
                      <option
                        key={department.departmentId}
                        value={String(department.departmentId)}
                      >
                        {department.departmentName}
                      </option>
                    ))}
                  </select>
                </div>


                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Designation
                  </label>

                  <select
                    name="designationId"
                    value={form.designationId}
                    onChange={handleChange}
                    required
                    disabled={!form.departmentId || designations.length === 0}
                    className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm bg-white disabled:bg-slate-100 disabled:cursor-not-allowed"
                  >
                    <option value="">
                      {!form.departmentId
                        ? "Select Department First"
                        : designations.length === 0
                          ? "No Designations Available"
                          : "Select Designation"}
                    </option>

                    {designations.map((designation) => (
                      <option
                        key={designation.designationId}
                        value={String(designation.designationId)}
                      >
                        {designation.designationName}
                      </option>
                    ))}
                  </select>
                </div>


                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Joining Date
                  </label>

                  <input
                    type="date"
                    name="joiningDate"
                    value={form.joiningDate}
                    onChange={handleChange}
                    required
                    className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm"
                  />
                </div>


                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Basic Salary
                  </label>

                  <input
                    type="number"
                    name="basic"
                    value={form.basic}
                    onChange={handleChange}
                    required
                    min="0"
                    placeholder="Enter basic salary"
                    className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm"
                  />
                </div>


                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    HRA
                  </label>

                  <input
                    type="number"
                    name="hra"
                    value={form.hra}
                    onChange={handleChange}
                    required
                    min="0"
                    placeholder="Enter HRA"
                    className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm"
                  />
                </div>


                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Allowance
                  </label>

                  <input
                    type="number"
                    name="allowance"
                    value={form.allowance}
                    onChange={handleChange}
                    required
                    min="0"
                    placeholder="Enter allowance"
                    className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm"
                  />
                </div>


                <div className="sm:col-span-2">
                  <label className="flex items-center gap-3 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      name="isActive"
                      checked={form.isActive}
                      onChange={handleChange}
                      className="w-4 h-4 accent-blue-700"
                    />
                    Active Employee
                  </label>
                </div>
              </div>


              <div className="flex justify-end gap-3 mt-7 pt-5 border-t border-slate-200">
                <button
                  type="button"
                  onClick={handleCloseForm}
                  className="px-5 py-3 text-sm font-medium text-slate-600 border border-slate-300 rounded-lg"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : isEditing
                      ? "Update Employee"
                      : "Add Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Employees;
