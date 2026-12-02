import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Department() {
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);

  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("ASC");
  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");


  const [designations, setDesignations] = useState([]);
  const [designationLoading, setDesignationLoading] = useState(true);
  const [designationSearch, setDesignationSearch] = useState("");
  const [designationPage, setDesignationPage] = useState(1);

  const [showDesignationForm, setShowDesignationForm] = useState(false);
  const [isDesignationEditing, setIsDesignationEditing] = useState(false);
  const [designationSaving, setDesignationSaving] = useState(false);
  const [designationError, setDesignationError] = useState("");

  const pageSize = 5;
  const designationPageSize = 5;

  const initialForm = {
    departmentId: 0,
    departmentHeadId: "",
    departmentName: "",
    isActive: true,
  };

  const initialDesignationForm = {
    designationId: 0,
    departmentId: "",
    designationName: "",
    isActive: true,
  };

  const [form, setForm] = useState(initialForm);
  const [designationForm, setDesignationForm] = useState(
    initialDesignationForm,
  );


  const getDepartments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/Department");

      const departmentData = Array.isArray(response.data) ? response.data : [];

      setDepartments(
        departmentData.map((department) => ({
          departmentId: department.departmentId ?? department.DepartmentId,

          departmentName:
            department.departmentName ?? department.DepartmentName,

          departmentHeadId:
            department.departmentHeadId ?? department.DepartmentHeadId,

          departmentHeadName:
            department.departmentHeadName ?? department.DepartmentHeadName,

          departmentHeadEmployeeCode:
            department.departmentHeadEmployeeCode ??
            department.DepartmentHeadEmployeeCode,

          isActive: department.isActive ?? department.IsActive,
        })),
      );
    } catch (error) {
      console.error("Failed to fetch departments:", error);

      setError(error.response?.data?.message || "Failed to load departments.");
    } finally {
      setLoading(false);
    }
  };


  const getDesignations = async () => {
    try {
      setDesignationLoading(true);

      const response = await api.get("/api/Designation");

      setDesignations(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Failed to fetch designations:", error);
      setDesignationError(
        error.response?.data?.message || "Failed to load designations.",
      );
    } finally {
      setDesignationLoading(false);
    }
  };

  useEffect(() => {
    getDepartments();
    getDesignations();
  }, []);


  const handleSearch = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };


  const handleSort = (e) => {
    setSortOrder(e.target.value);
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
    setForm(initialForm);
    setIsEditing(false);
    setFormError("");
    setShowForm(true);
  };


  const handleEdit = async (departmentId) => {
    try {
      setFormError("");

      const response = await api.get(`/api/Department/${departmentId}`);

      const department = response.data;

      setForm({
        departmentId: department.departmentId ?? department.DepartmentId,

        departmentHeadId:
          department.departmentHeadId ?? department.DepartmentHeadId ?? "",

        departmentName:
          department.departmentName ?? department.DepartmentName ?? "",

        isActive: department.isActive ?? department.IsActive ?? true,
      });

      setIsEditing(true);
      setShowForm(true);
    } catch (error) {
      console.error("Failed to fetch department:", error);

      setError(
        error.response?.data?.message || "Failed to load department details.",
      );
    }
  };


  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setFormError("");

      const departmentData = {
        departmentHeadId: Number(form.departmentHeadId),
        departmentName: form.departmentName,
        isActive: form.isActive,
      };

      if (isEditing) {
        await api.put(`/api/Department/${form.departmentId}`, departmentData);
      } else {
        await api.post("/api/Department", departmentData);
      }

      setShowForm(false);
      setForm(initialForm);

      await getDepartments();
    } catch (error) {
      console.error("Failed to save department:", error);
      console.error("Backend response:", error.response?.data);

      setFormError(
        error.response?.data?.message ||
          error.response?.data?.title ||
          "Failed to save department. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };


  const handleDelete = async (departmentId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this department?",
    );

    if (!confirmDelete) return;

    try {
      setError("");

      await api.delete(`/api/Department/${departmentId}`);

      await getDepartments();
    } catch (error) {
      console.error("Failed to delete department:", error);

      setError(error.response?.data?.message || "Failed to delete department.");
    }
  };


  const handleCloseForm = () => {
    setShowForm(false);
    setForm(initialForm);
    setFormError("");
  };


  const filteredDepartments = useMemo(() => {
    const filtered = departments.filter((department) =>
      department.departmentName?.toLowerCase().includes(search.toLowerCase()),
    );

    return [...filtered].sort((a, b) => {
      return sortOrder === "ASC"
        ? a.departmentId - b.departmentId
        : b.departmentId - a.departmentId;
    });
  }, [departments, search, sortOrder]);


  const totalPages = Math.ceil(filteredDepartments.length / pageSize);

  const paginatedDepartments = filteredDepartments.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };


  const filteredDesignations = useMemo(() => {
    return designations.filter((designation) =>
      designation.designationName
        ?.toLowerCase()
        .includes(designationSearch.toLowerCase()),
    );
  }, [designations, designationSearch]);


  const designationTotalPages = Math.ceil(
    filteredDesignations.length / designationPageSize,
  );

  const paginatedDesignations = filteredDesignations.slice(
    (designationPage - 1) * designationPageSize,
    designationPage * designationPageSize,
  );


  const handleAddDesignation = () => {
    setDesignationForm(initialDesignationForm);
    setIsDesignationEditing(false);
    setDesignationError("");
    setShowDesignationForm(true);
  };


  const handleEditDesignation = async (designationId) => {
    try {
      setDesignationError("");

      const response = await api.get(`/api/Designation/${designationId}`);

      const designation = response.data;

      setDesignationForm({
        designationId: designation.designationId ?? designation.DesignationId,

        departmentId:
          designation.departmentId ?? designation.DepartmentId ?? "",

        designationName:
          designation.designationName ?? designation.DesignationName ?? "",

        isActive: designation.isActive ?? designation.IsActive ?? true,
      });

      setIsDesignationEditing(true);
      setShowDesignationForm(true);
    } catch (error) {
      console.error("Failed to fetch designation:", error);

      setDesignationError(
        error.response?.data?.message || "Failed to load designation details.",
      );
    }
  };


  const handleDesignationChange = (e) => {
    const { name, value, type, checked } = e.target;

    setDesignationForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };


  const handleDesignationSubmit = async (e) => {
    e.preventDefault();

    try {
      setDesignationSaving(true);
      setDesignationError("");

      const designationData = {
        departmentId: Number(designationForm.departmentId),
        designationName: designationForm.designationName,
        isActive: designationForm.isActive,
      };

      if (isDesignationEditing) {
        await api.put(
          `/api/Designation/${designationForm.designationId}`,
          designationData,
        );
      } else {
        await api.post("/api/Designation", designationData);
      }

      setShowDesignationForm(false);
      setDesignationForm(initialDesignationForm);

      await getDesignations();
    } catch (error) {
      console.error("Failed to save designation:", error);
      console.error("Backend response:", error.response?.data);

      setDesignationError(
        error.response?.data?.message ||
          error.response?.data?.title ||
          "Failed to save designation. Please try again.",
      );
    } finally {
      setDesignationSaving(false);
    }
  };


  const handleDeleteDesignation = async (designationId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this designation?",
    );

    if (!confirmDelete) return;

    try {
      setDesignationError("");

      await api.delete(`/api/Designation/${designationId}`);

      await getDesignations();
    } catch (error) {
      console.error("Failed to delete designation:", error);

      setDesignationError(
        error.response?.data?.message || "Failed to delete designation.",
      );
    }
  };


  const handleCloseDesignationForm = () => {
    setShowDesignationForm(false);
    setDesignationForm(initialDesignationForm);
    setDesignationError("");
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="max-w-7xl mx-auto">

        <div className="mb-7">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-800">Departments</h1>

              <p className="text-sm text-slate-500 mt-1">
                Manage and view all departments
              </p>
            </div>

            <button
              onClick={handleAdd}
              className="bg-blue-700 hover:bg-blue-800 text-white px-5 py-3 rounded-lg text-sm font-semibold transition"
            >
              + Add Department
            </button>
          </div>
        </div>


        {error && !showForm && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-3 mb-5 text-sm">
            {error}
          </div>
        )}


        <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              placeholder="Search departments..."
              value={search}
              onChange={handleSearch}
              className="flex-1 border border-slate-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />

            <select
              value={sortOrder}
              onChange={handleSort}
              className="border border-slate-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-600 bg-white"
            >
              <option value="ASC">Ascending</option>
              <option value="DESC">Descending</option>
            </select>
          </div>
        </div>


        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs text-slate-500 uppercase">
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Department Name</th>
                  <th className="px-6 py-4">Department Head</th>
                  <th className="px-6 py-4">Employee Code</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center py-10 text-slate-500"
                    >
                      Loading departments...
                    </td>
                  </tr>
                ) : paginatedDepartments.length > 0 ? (
                  paginatedDepartments.map((department) => (
                    <tr
                      key={department.departmentId}
                      className="border-t border-slate-100 hover:bg-slate-50 transition"
                    >
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {department.departmentId}
                      </td>

                      <td className="px-6 py-4 text-sm font-medium text-slate-800">
                        {department.departmentName}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {department.departmentHeadName || "Not Assigned"}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {department.departmentHeadEmployeeCode || "N/A"}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            department.isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {department.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-3">
                          <button
                            onClick={() => handleEdit(department.departmentId)}
                            className="text-blue-600 hover:text-blue-800 text-sm font-semibold"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() =>
                              handleDelete(department.departmentId)
                            }
                            className="text-red-600 hover:text-red-800 text-sm font-semibold"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center py-10 text-sm text-slate-400"
                    >
                      No departments found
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
              className="px-4 py-2 text-sm border border-slate-300 rounded-lg disabled:opacity-40 hover:bg-slate-100"
            >
              Previous
            </button>

            <span className="text-sm text-slate-500">
              Page {currentPage} of {totalPages || 1}
            </span>

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= totalPages || loading}
              className="px-4 py-2 text-sm border border-slate-300 rounded-lg disabled:opacity-40 hover:bg-slate-100"
            >
              Next
            </button>
          </div>
        </div>


        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mt-8">

          <div className="p-5 border-b border-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Designations
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  Manage designations and their associated departments
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  placeholder="Search designations..."
                  value={designationSearch}
                  onChange={(e) => {
                    setDesignationSearch(e.target.value);
                    setDesignationPage(1);
                  }}
                  className="border border-slate-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />

                <button
                  onClick={handleAddDesignation}
                  className="bg-blue-700 hover:bg-blue-800 text-white px-5 py-3 rounded-lg text-sm font-semibold transition whitespace-nowrap"
                >
                  + Add Designation
                </button>
              </div>
            </div>
          </div>


          {designationError && !showDesignationForm && (
            <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-3 m-5 text-sm">
              {designationError}
            </div>
          )}


          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs text-slate-500 uppercase">
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Designation Name</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody>
                {designationLoading ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="text-center py-10 text-slate-500"
                    >
                      Loading designations...
                    </td>
                  </tr>
                ) : paginatedDesignations.length > 0 ? (
                  paginatedDesignations.map((designation) => {
                    const department = departments.find(
                      (dept) =>
                        Number(dept.departmentId) ===
                        Number(designation.departmentId),
                    );

                    return (
                      <tr
                        key={designation.designationId}
                        className="border-t border-slate-100 hover:bg-slate-50 transition"
                      >
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {designation.designationId}
                        </td>

                        <td className="px-6 py-4 text-sm font-medium text-slate-800">
                          {designation.designationName}
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {department?.departmentName || "N/A"}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              designation.isActive
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {designation.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-3">
                            <button
                              onClick={() =>
                                handleEditDesignation(designation.designationId)
                              }
                              className="text-blue-600 hover:text-blue-800 text-sm font-semibold"
                            >
                              Edit
                            </button>

                            <button
                              onClick={() =>
                                handleDeleteDesignation(
                                  designation.designationId,
                                )
                              }
                              className="text-red-600 hover:text-red-800 text-sm font-semibold"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={5}
                      className="text-center py-10 text-sm text-slate-400"
                    >
                      No designations found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>


          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100">
            <button
              onClick={() => setDesignationPage((prev) => prev - 1)}
              disabled={designationPage === 1 || designationLoading}
              className="px-4 py-2 text-sm border border-slate-300 rounded-lg disabled:opacity-40 hover:bg-slate-100"
            >
              Previous
            </button>

            <span className="text-sm text-slate-500">
              Page {designationPage} of {designationTotalPages || 1}
            </span>

            <button
              onClick={() => setDesignationPage((prev) => prev + 1)}
              disabled={
                designationPage >= designationTotalPages || designationLoading
              }
              className="px-4 py-2 text-sm border border-slate-300 rounded-lg disabled:opacity-40 hover:bg-slate-100"
            >
              Next
            </button>
          </div>
        </div>
      </div>


      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">

            <div className="flex items-center justify-between p-6 border-b border-slate-200">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  {isEditing ? "Update Department" : "Add Department"}
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  Enter department information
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

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Department Name
                  </label>

                  <input
                    type="text"
                    name="departmentName"
                    value={form.departmentName}
                    onChange={handleChange}
                    required
                    placeholder="Enter department name"
                    className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-600"
                  />
                </div>


                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Department Head ID
                  </label>

                  <input
                    type="number"
                    name="departmentHeadId"
                    value={form.departmentHeadId}
                    onChange={handleChange}
                    required
                    min="1"
                    placeholder="Enter department head ID"
                    className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-600"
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
                    Active Department
                  </label>
                </div>
              </div>


              <div className="flex justify-end gap-3 mt-7 pt-5 border-t border-slate-200">
                <button
                  type="button"
                  onClick={handleCloseForm}
                  className="px-5 py-3 text-sm font-medium text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-100"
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
                      ? "Update Department"
                      : "Add Department"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {showDesignationForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">

            <div className="flex items-center justify-between p-6 border-b border-slate-200">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  {isDesignationEditing
                    ? "Update Designation"
                    : "Add Designation"}
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  Enter designation information
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseDesignationForm}
                className="text-slate-400 hover:text-slate-700 text-2xl"
              >
                ×
              </button>
            </div>


            <form onSubmit={handleDesignationSubmit} className="p-6">
              {designationError && (
                <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-3 mb-5 text-sm">
                  {designationError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Designation Name
                  </label>

                  <input
                    type="text"
                    name="designationName"
                    value={designationForm.designationName}
                    onChange={handleDesignationChange}
                    required
                    placeholder="Enter designation name"
                    className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-600"
                  />
                </div>


                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Department
                  </label>

                  <select
                    name="departmentId"
                    value={designationForm.departmentId}
                    onChange={handleDesignationChange}
                    required
                    className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-600 bg-white"
                  >
                    <option value="">Select Department</option>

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


                <div className="sm:col-span-2">
                  <label className="flex items-center gap-3 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      name="isActive"
                      checked={designationForm.isActive}
                      onChange={handleDesignationChange}
                      className="w-4 h-4 accent-blue-700"
                    />
                    Active Designation
                  </label>
                </div>
              </div>


              <div className="flex justify-end gap-3 mt-7 pt-5 border-t border-slate-200">
                <button
                  type="button"
                  onClick={handleCloseDesignationForm}
                  className="px-5 py-3 text-sm font-medium text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-100"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={designationSaving}
                  className="px-5 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg disabled:opacity-50"
                >
                  {designationSaving
                    ? "Saving..."
                    : isDesignationEditing
                      ? "Update Designation"
                      : "Add Designation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Department;
