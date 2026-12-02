import { useEffect, useState } from "react";
import api from "../Services/api";

function Salary() {
  const today = new Date();
  const todayString = today.toISOString().split("T")[0];

  const [salaryList, setSalaryList] = useState([]);
  const [salarySearchId, setSalarySearchId] = useState("");

  const [salaryForm, setSalaryForm] = useState({
    employeeId: "",
    basic: "",
    hra: "",
    allowance: "",
    effectiveFrom: todayString,
  });

  const [editingSalary, setEditingSalary] = useState(false);
  const [salaryLoading, setSalaryLoading] = useState(false);
  const [salaryError, setSalaryError] = useState("");
  const [salarySuccess, setSalarySuccess] = useState("");

  const getField = (item, camelCase, pascalCase) =>
    item?.[camelCase] ?? item?.[pascalCase];

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));



  const getAllSalaries = async () => {
    setSalaryLoading(true);
    setSalaryError("");

    try {
      const response = await api.get("/api/SalaryStructrues");

      setSalaryList(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setSalaryError(
        err.response?.data?.message || "Unable to fetch salary structures.",
      );
    } finally {
      setSalaryLoading(false);
    }
  };

  useEffect(() => {
    getAllSalaries();
  }, []);



  const handleSalaryChange = (e) => {
    const { name, value } = e.target;

    setSalaryForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetSalaryForm = () => {
    setSalaryForm({
      employeeId: "",
      basic: "",
      hra: "",
      allowance: "",
      effectiveFrom: todayString,
    });

    setEditingSalary(false);
  };


  const saveSalary = async (e) => {
    e.preventDefault();

    if (!salaryForm.employeeId || Number(salaryForm.employeeId) <= 0) {
      setSalaryError("Please enter a valid Employee ID.");
      return;
    }

    if (salaryForm.basic === "" || Number(salaryForm.basic) < 0) {
      setSalaryError("Please enter a valid Basic Salary.");
      return;
    }

    const salaryData = {
      employeeId: Number(salaryForm.employeeId),
      basic: Number(salaryForm.basic),
      hra: Number(salaryForm.hra || 0),
      allowance: Number(salaryForm.allowance || 0),
      effectiveFrom: salaryForm.effectiveFrom,
    };

    setSalaryLoading(true);
    setSalaryError("");
    setSalarySuccess("");

    try {
      if (editingSalary) {
        await api.put("/api/SalaryStructrues", salaryData);
        setSalarySuccess("Salary structure updated successfully.");
      } else {
        await api.post("/api/SalaryStructrues", salaryData);
        setSalarySuccess("Salary structure added successfully.");
      }

      resetSalaryForm();
      await getAllSalaries();
    } catch (err) {
      setSalaryError(
        err.response?.data?.message || "Unable to save salary structure.",
      );
    } finally {
      setSalaryLoading(false);
    }
  };


  const searchSalary = async (e) => {
    e.preventDefault();

    if (!salarySearchId || Number(salarySearchId) <= 0) {
      setSalaryError("Please enter a valid Employee ID.");
      return;
    }

    setSalaryLoading(true);
    setSalaryError("");
    setSalarySuccess("");

    try {
      const response = await api.get(
        `/api/SalaryStructrues/${Number(salarySearchId)}`,
      );

      const salaryData = Array.isArray(response.data)
        ? response.data
        : response.data
          ? [response.data]
          : [];

      if (salaryData.length === 0) {
        setSalaryError("Salary structure not found.");
        setSalaryList([]);
        return;
      }

      setSalaryList(salaryData);
    } catch (err) {
      setSalaryList([]);

      setSalaryError(
        err.response?.status === 404
          ? "Salary structure not found."
          : err.response?.data?.message || "Unable to search salary structure.",
      );
    } finally {
      setSalaryLoading(false);
    }
  };



  const editSalary = (item) => {
    setSalaryForm({
      employeeId: getField(item, "employeeId", "EmployeeId") ?? "",
      basic: getField(item, "basic", "Basic") ?? "",
      hra: getField(item, "hra", "HRA") ?? 0,
      allowance: getField(item, "allowance", "Allowance") ?? 0,
      effectiveFrom: String(
        getField(item, "effectiveFrom", "EffectiveFrom") || todayString,
      ).split("T")[0],
    });

    setEditingSalary(true);
    setSalaryError("");
    setSalarySuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };



  const deleteSalary = async (id) => {
    if (
      !window.confirm("Are you sure you want to delete this salary structure?")
    ) {
      return;
    }

    setSalaryLoading(true);
    setSalaryError("");
    setSalarySuccess("");

    try {
      await api.delete("/api/SalaryStructrues", {
        params: {
          employeeId: id,
        },
      });

      setSalarySuccess("Salary structure deleted successfully.");
      await getAllSalaries();
    } catch (err) {
      setSalaryError(
        err.response?.data?.message || "Unable to delete salary structure.",
      );
    } finally {
      setSalaryLoading(false);
    }
  };

  

  const showAllSalaries = () => {
    setSalarySearchId("");
    setSalaryError("");
    setSalarySuccess("");
    getAllSalaries();
  };



  const tableHeading =
    "whitespace-nowrap bg-gray-50 px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500";

  const tableCell = "whitespace-nowrap px-5 py-4 text-sm text-gray-700";



  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto max-w-7xl">

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
              Administration
            </p>

            <h1 className="text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
              Salary Management
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Create, update and manage employee salary structures.
            </p>
          </div>

          <button
            type="button"
            onClick={showAllSalaries}
            disabled={salaryLoading}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
          >
            ↻ Refresh Salaries
          </button>
        </div>


        {salaryError && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {salaryError}
          </div>
        )}

        {salarySuccess && (
          <div className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            {salarySuccess}
          </div>
        )}


        <div className="mb-6 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-6 py-5">
            <h2 className="font-semibold text-gray-900">
              {editingSalary
                ? "Update Salary Structure"
                : "Add Salary Structure"}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Enter the employee's salary components.
            </p>
          </div>

          <form onSubmit={saveSalary} className="p-6">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Employee ID
                </label>

                <input
                  type="number"
                  name="employeeId"
                  min="1"
                  value={salaryForm.employeeId}
                  onChange={handleSalaryChange}
                  disabled={editingSalary}
                  placeholder="Enter employee ID"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Basic Salary
                </label>

                <input
                  type="number"
                  name="basic"
                  min="0"
                  step="0.01"
                  value={salaryForm.basic}
                  onChange={handleSalaryChange}
                  placeholder="Enter basic salary"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  HRA
                </label>

                <input
                  type="number"
                  name="hra"
                  min="0"
                  step="0.01"
                  value={salaryForm.hra}
                  onChange={handleSalaryChange}
                  placeholder="Enter HRA"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Allowance
                </label>

                <input
                  type="number"
                  name="allowance"
                  min="0"
                  step="0.01"
                  value={salaryForm.allowance}
                  onChange={handleSalaryChange}
                  placeholder="Enter allowance"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Effective From
                </label>

                <input
                  type="date"
                  name="effectiveFrom"
                  value={salaryForm.effectiveFrom}
                  onChange={handleSalaryChange}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3 border-t border-gray-100 pt-5">
              <button
                type="submit"
                disabled={salaryLoading}
                className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                {salaryLoading
                  ? "Processing..."
                  : editingSalary
                    ? "Save Changes"
                    : "Add Salary Structure"}
              </button>

              <button
                type="button"
                onClick={resetSalaryForm}
                className="rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                {editingSalary ? "Cancel Edit" : "Clear Form"}
              </button>
            </div>
          </form>
        </div>


        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-gray-900">
            Search Employee Salary
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Find a salary structure using an Employee ID.
          </p>

          <form
            onSubmit={searchSalary}
            className="mt-5 flex flex-col gap-3 sm:flex-row"
          >
            <input
              type="number"
              min="1"
              value={salarySearchId}
              onChange={(e) => setSalarySearchId(e.target.value)}
              placeholder="Enter Employee ID"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:max-w-sm"
              required
            />

            <button
              type="submit"
              disabled={salaryLoading}
              className="rounded-lg bg-gray-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:opacity-50"
            >
              Search Salary
            </button>

            <button
              type="button"
              onClick={showAllSalaries}
              disabled={salaryLoading}
              className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
            >
              View All
            </button>
          </form>
        </div>


        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-6 py-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-gray-900">
                Employee Salary Records
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Salary details and available actions.
              </p>
            </div>

            <span className="w-fit rounded-full bg-blue-50 px-3 py-1.5 text-sm font-semibold text-blue-700">
              {salaryList.length} Records
            </span>
          </div>

          {salaryLoading ? (
            <div className="p-12 text-center text-sm text-gray-500">
              Loading salary records...
            </div>
          ) : salaryList.length === 0 ? (
            <div className="p-12 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-xl text-gray-500">
                ₹
              </div>

              <p className="font-semibold text-gray-700">
                No Salary Records Found
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Add a salary structure or search for an employee.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px]">
                <thead>
                  <tr>
                    <th className={tableHeading}>Employee ID</th>
                    <th className={tableHeading}>Employee Code</th>
                    <th className={tableHeading}>Employee Name</th>
                    <th className={tableHeading}>Department</th>
                    <th className={tableHeading}>Basic</th>
                    <th className={tableHeading}>HRA</th>
                    <th className={tableHeading}>Allowance</th>
                    <th className={tableHeading}>Effective From</th>
                    <th className={tableHeading}>Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {salaryList.map((item, index) => {
                    const id = getField(item, "employeeId", "EmployeeId");

                    return (
                      <tr
                        key={
                          getField(
                            item,
                            "salaryStructureId",
                            "SalaryStructureId",
                          ) ?? index
                        }
                        className="transition hover:bg-slate-50"
                      >
                        <td
                          className={`${tableCell} font-semibold text-gray-900`}
                        >
                          {id}
                        </td>

                        <td className={tableCell}>
                          {getField(item, "employeeCode", "EmployeeCode") ||
                            "-"}
                        </td>

                        <td
                          className={`${tableCell} font-medium text-gray-900`}
                        >
                          {getField(item, "employeeName", "EmployeeName") ||
                            "-"}
                        </td>

                        <td className={tableCell}>
                          {getField(item, "departmentName", "DepartmentName") ||
                            "-"}
                        </td>

                        <td className={tableCell}>
                          {formatCurrency(getField(item, "basic", "Basic"))}
                        </td>

                        <td className={tableCell}>
                          {formatCurrency(getField(item, "hra", "HRA"))}
                        </td>

                        <td className={tableCell}>
                          {formatCurrency(
                            getField(item, "allowance", "Allowance"),
                          )}
                        </td>

                        <td className={tableCell}>
                          {getField(item, "effectiveFrom", "EffectiveFrom")
                            ? new Date(
                                getField(
                                  item,
                                  "effectiveFrom",
                                  "EffectiveFrom",
                                ),
                              ).toLocaleDateString("en-IN")
                            : "-"}
                        </td>

                        <td className={tableCell}>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => editSalary(item)}
                              className="rounded-md bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => deleteSalary(id)}
                              className="rounded-md bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Salary;
