import { useEffect, useState } from "react";
import api from "../Services/api";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

function Payroll() {
  const today = new Date();


  const [employeeId, setEmployeeId] = useState("");
  const [payrollMonth, setPayrollMonth] = useState(today.getMonth() + 1);
  const [payrollYear, setPayrollYear] = useState(today.getFullYear());

  const [payroll, setPayroll] = useState(null);
  const [payrollList, setPayrollList] = useState([]);
  const [payrollLoading, setPayrollLoading] = useState(false);
  const [payrollError, setPayrollError] = useState("");



  const [pendingEmployees, setPendingEmployees] = useState([]);
  const [deductions, setDeductions] = useState({});
  const [pendingLoading, setPendingLoading] = useState(false);
  const [generatingEmployee, setGeneratingEmployee] = useState(null);

  const [generationError, setGenerationError] = useState("");
  const [generationSuccess, setGenerationSuccess] = useState("");


  const [paidPayroll, setPaidPayroll] = useState([]);
  const [paidPayrollLoading, setPaidPayrollLoading] = useState(false);
  const [showPaidPayroll, setShowPaidPayroll] = useState(false);



  const getField = (item, camelCase, pascalCase) =>
    item?.[camelCase] ?? item?.[pascalCase];

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));

  const getMonthName = (month) =>
    new Date(2000, Number(month) - 1).toLocaleString("en-IN", {
      month: "long",
    });

  const getStatusStyle = (status) => {
    const value = String(status || "").toLowerCase();

    if (value === "paid") return "bg-emerald-50 text-emerald-700";
    if (value === "pending") return "bg-amber-50 text-amber-700";

    return "bg-gray-100 text-gray-600";
  };



  const downloadPayrollPDF = () => {
    if (!payroll) {
      alert("No payroll details available.");
      return;
    }

    const doc = new jsPDF();

    const employeeIdValue = getField(payroll, "employeeId", "EmployeeId");
    const payrollIdValue = getField(payroll, "payRollId", "PayRollId");
    const payrollMonthValue =
      getField(payroll, "payRollMonth", "PayRollMonth") ?? payrollMonth;
    const payrollYearValue =
      getField(payroll, "payRollYear", "PayRollYear") ?? payrollYear;
    const payrollStatus = getField(payroll, "status", "Status") ?? "Unknown";
    const grossSalaryValue =
      getField(payroll, "grossSalary", "GrossSalary") ?? 0;
    const totalDeductionValue =
      getField(payroll, "totalDeduction", "TotalDeduction") ?? 0;
    const netSalaryValue = getField(payroll, "netSalary", "NetSalary") ?? 0;

    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text("Mini HRMS", 14, 20);

    doc.setFontSize(15);
    doc.text("Payroll Details", 14, 32);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Employee ID: ${employeeIdValue ?? "-"}`, 14, 45);
    doc.text(`Payroll ID: ${payrollIdValue ?? "-"}`, 14, 52);
    doc.text(
      `Payroll Period: ${getMonthName(payrollMonthValue)} ${payrollYearValue}`,
      14,
      59,
    );
    doc.text(`Status: ${payrollStatus}`, 14, 66);

    autoTable(doc, {
      startY: 76,
      head: [["Salary Description", "Amount"]],
      body: [
        ["Gross Salary", formatCurrency(grossSalaryValue)],
        ["Total Deductions", formatCurrency(totalDeductionValue)],
        ["Net Salary", formatCurrency(netSalaryValue)],
      ],
      theme: "grid",
      headStyles: {
        fillColor: [37, 99, 235],
        textColor: 255,
        fontStyle: "bold",
      },
      styles: {
        font: "helvetica",
        fontSize: 10,
        cellPadding: 4,
      },
      columnStyles: {
        1: { halign: "right" },
      },
    });

    const fileMonth = String(payrollMonthValue).padStart(2, "0");
    doc.save(
      `Payroll_Employee_${employeeIdValue}_${fileMonth}_${payrollYearValue}.pdf`,
    );
  };

  const tableHeading =
    "whitespace-nowrap bg-gray-50 px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500";

  const tableCell = "whitespace-nowrap px-5 py-4 text-sm text-gray-700";



  const getPendingEmployees = async () => {
    setPendingLoading(true);
    setGenerationError("");

    try {
      const response = await api.get("/api/PayRoll/pending-employees", {
        params: {
          month: Number(payrollMonth),
          year: Number(payrollYear),
        },
      });

      setPendingEmployees(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setGenerationError(
        err.response?.data?.message || "Unable to fetch pending employees.",
      );
    } finally {
      setPendingLoading(false);
    }
  };

  useEffect(() => {
    getPendingEmployees();
  }, [payrollMonth, payrollYear]);



  const getMonthlyPayroll = async (e) => {
    e.preventDefault();

    if (!employeeId || Number(employeeId) <= 0) {
      setPayrollError("Please enter a valid Employee ID.");
      return;
    }

    setPayrollLoading(true);
    setPayrollError("");
    setPayroll(null);
    setPayrollList([]);
    setShowPaidPayroll(false);

    try {
      const response = await api.get("/api/PayRoll", {
        params: {
          employeeId: Number(employeeId),
          payrollMonth: Number(payrollMonth),
          payrollYear: Number(payrollYear),
        },
      });

      if (!response.data) {
        setPayrollError("No payroll record found for the selected month.");
        return;
      }

      setPayroll(response.data);
    } catch (err) {
      setPayrollError(
        err.response?.status === 404
          ? "Payroll record not found."
          : err.response?.data?.message || "Unable to fetch payroll details.",
      );
    } finally {
      setPayrollLoading(false);
    }
  };



  const getAllPayroll = async () => {
    setPayrollLoading(true);
    setPayrollError("");
    setPayroll(null);
    setPayrollList([]);
    setShowPaidPayroll(false);

    try {
      const response = await api.get("/api/PayRoll/all", {
        params: {
          payrollMonth: Number(payrollMonth),
          payrollYear: Number(payrollYear),
        },
      });

      const data = response.data;
      const records = Array.isArray(data) ? data : data ? [data] : [];

      if (records.length === 0) {
        setPayrollError("No payroll records found for the selected month.");
        return;
      }

      setPayrollList(records);
    } catch (err) {
      setPayrollError(
        err.response?.data?.message || "Unable to fetch all payroll records.",
      );
    } finally {
      setPayrollLoading(false);
    }
  };


  const handleDeductionChange = (id, value) => {
    setDeductions((prev) => ({
      ...prev,
      [id]: value,
    }));
  };



  const generatePayroll = async (id) => {
    const deductionValue = deductions[id] ?? "";

    if (deductionValue === "") {
      setGenerationError(
        `Please enter deductions for Employee ${id}. Enter 0 if there are no deductions.`,
      );
      setGenerationSuccess("");
      return;
    }

    const deduction = Number(deductionValue);

    if (!Number.isFinite(deduction) || deduction < 0) {
      setGenerationError("Deduction cannot be negative or invalid.");
      setGenerationSuccess("");
      return;
    }

    if (
      !window.confirm(
        `Generate payroll for Employee ${id} for ${getMonthName(
          payrollMonth,
        )} ${payrollYear}?`,
      )
    ) {
      return;
    }

    setGeneratingEmployee(id);
    setGenerationError("");
    setGenerationSuccess("");

    try {
      const payrollData = {
        employeeId: Number(id),
        payRollMonth: Number(payrollMonth),
        payRollYear: Number(payrollYear),
        totalDeduction: deduction,
      };

      const response = await api.post("/api/PayRoll/add", payrollData);

      setGenerationSuccess(
        `Payroll generated successfully for Employee ${id}. Payroll ID: ${response.data.payRollId}`,
      );

      setDeductions((prev) => ({
        ...prev,
        [id]: "",
      }));

      await getPendingEmployees();
      await getAllPayroll();
      await getPaidPayroll();
    } catch (err) {
      setGenerationError(
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message || "Unable to generate payroll.",
      );
    } finally {
      setGeneratingEmployee(null);
    }
  };

 
  const getPaidPayroll = async () => {
    setPaidPayrollLoading(true);
    setPayrollError("");
    setShowPaidPayroll(true);
    setPayroll(null);
    setPayrollList([]);

    try {
      const response = await api.get("/api/PayRoll/paid", {
        params: {
          month: Number(payrollMonth),
          year: Number(payrollYear),
        },
      });

      setPaidPayroll(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setPaidPayroll([]);

      setPayrollError(
        err.response?.data?.message || "Unable to fetch paid payroll records.",
      );
    } finally {
      setPaidPayrollLoading(false);
    }
  };


  const handleMonthChange = (value) => {
    setPayrollMonth(Number(value));
    setPayroll(null);
    setPayrollList([]);
    setPaidPayroll([]);
    setShowPaidPayroll(false);
    setPayrollError("");
    setGenerationError("");
    setGenerationSuccess("");
  };

  const handleYearChange = (value) => {
    setPayrollYear(Number(value));
    setPayroll(null);
    setPayrollList([]);
    setPaidPayroll([]);
    setShowPaidPayroll(false);
    setPayrollError("");
    setGenerationError("");
    setGenerationSuccess("");
  };


  const grossSalary = getField(payroll, "grossSalary", "GrossSalary") ?? 0;

  const totalDeduction =
    getField(payroll, "totalDeduction", "TotalDeduction") ?? 0;

  const netSalary = getField(payroll, "netSalary", "NetSalary") ?? 0;

  const month = getField(payroll, "payRollMonth", "PayRollMonth");
  const year = getField(payroll, "payRollYear", "PayRollYear");
  const status = getField(payroll, "status", "Status");

  

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto max-w-7xl">

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
              Administration
            </p>

            <h1 className="text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
              Payroll Management
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Generate monthly payroll and manage employee payment records.
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white px-5 py-3 shadow-sm">
            <p className="text-xs font-medium text-gray-500">Current Period</p>

            <p className="mt-1 font-semibold text-gray-800">
              {getMonthName(today.getMonth() + 1)} {today.getFullYear()}
            </p>
          </div>
        </div>


        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-5">
            <h2 className="font-semibold text-gray-900">Payroll Period</h2>

            <p className="mt-1 text-sm text-gray-500">
              Select the month and year for payroll operations.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Payroll Month
              </label>

              <select
                value={payrollMonth}
                onChange={(e) => handleMonthChange(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {getMonthName(i + 1)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Payroll Year
              </label>

              <input
                type="number"
                min="2000"
                max="2100"
                value={payrollYear}
                onChange={(e) => handleYearChange(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              />
            </div>
          </div>
        </div>


        <div className="mb-6 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-6 py-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-gray-900">
                Generate Monthly Payroll
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Generate payroll for employees who have not been paid for this
                period.
              </p>
            </div>

            <button
              type="button"
              onClick={getPendingEmployees}
              disabled={pendingLoading || generatingEmployee !== null}
              className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
            >
              {pendingLoading ? "Refreshing..." : "↻ Refresh Employees"}
            </button>
          </div>

          <div className="p-6">

            {generationSuccess && (
              <div className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                ✓ {generationSuccess}
              </div>
            )}

            {generationError && (
              <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                ! {generationError}
              </div>
            )}


            <div className="mb-5 flex flex-col justify-between gap-3 rounded-xl bg-amber-50 p-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-semibold text-amber-900">
                  Employees Awaiting Payroll
                </p>

                <p className="mt-1 text-sm text-amber-700">
                  {getMonthName(payrollMonth)} {payrollYear}
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl font-bold text-amber-700 shadow-sm">
                {pendingEmployees.length}
              </div>
            </div>


            {pendingLoading ? (
              <div className="p-10 text-center text-sm text-gray-500">
                Loading pending employees...
              </div>
            ) : pendingEmployees.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-300 px-6 py-12 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-xl text-emerald-600">
                  ✓
                </div>

                <p className="font-semibold text-gray-800">
                  No Pending Employees
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  No employees are awaiting payroll for this period.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-gray-200">
                <table className="w-full min-w-[700px]">
                  <thead>
                    <tr>
                      <th className={tableHeading}>Employee ID</th>
                      <th className={tableHeading}>Deduction Amount</th>
                      <th className={tableHeading}>Status</th>
                      <th className={tableHeading}>Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {pendingEmployees.map((id) => (
                      <tr key={id} className="transition hover:bg-slate-50">
                        <td
                          className={`${tableCell} font-semibold text-gray-900`}
                        >
                          Employee #{id}
                        </td>

                        <td className={tableCell}>
                          <div className="relative w-48">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                              ₹
                            </span>

                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={deductions[id] ?? ""}
                              onChange={(e) =>
                                handleDeductionChange(id, e.target.value)
                              }
                              placeholder="0.00"
                              disabled={generatingEmployee !== null}
                              className="w-full rounded-lg border border-gray-300 py-2.5 pl-8 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
                            />
                          </div>
                        </td>

                        <td className={tableCell}>
                          <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                            Pending
                          </span>
                        </td>

                        <td className={tableCell}>
                          <button
                            type="button"
                            onClick={() => generatePayroll(id)}
                            disabled={generatingEmployee !== null}
                            className="rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {generatingEmployee === id
                              ? "Generating..."
                              : "Generate Payroll"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <p className="mt-4 text-xs text-gray-500">
              Enter 0 if the employee has no deductions.
            </p>
          </div>
        </div>


        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-5">
            <h2 className="font-semibold text-gray-900">Payroll Reports</h2>

            <p className="mt-1 text-sm text-gray-500">
              Search an employee's payroll or view payroll records for the
              selected period.
            </p>
          </div>


          <form onSubmit={getMonthlyPayroll}>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Search Payroll by Employee ID
            </label>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="number"
                min="1"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                placeholder="Enter Employee ID"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:max-w-sm"
                required
              />

              <button
                type="submit"
                disabled={payrollLoading}
                className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                {payrollLoading ? "Searching..." : "Search Payroll"}
              </button>
            </div>
          </form>


          <div className="mt-6 flex flex-wrap gap-3 border-t border-gray-100 pt-5">
            <button
              type="button"
              onClick={getPaidPayroll}
              disabled={paidPayrollLoading}
              className="rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {paidPayrollLoading ? "Loading..." : "View Paid Payroll"}
            </button>
          </div>
        </div>


        {payrollError && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {payrollError}
          </div>
        )}


        {payroll && (
          <div className="mb-6 space-y-5">

            <div className="flex flex-col justify-between gap-3 rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
              <div>
                <p className="text-sm text-gray-500">Employee Payroll</p>

                <h2 className="mt-1 text-xl font-bold text-gray-900">
                  {month ? getMonthName(month) : getMonthName(payrollMonth)}{" "}
                  {year || payrollYear}
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  Employee ID: {getField(payroll, "employeeId", "EmployeeId")}
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  Payroll ID: {getField(payroll, "payRollId", "PayRollId")}
                </p>
              </div>

              <span
                className={`w-fit rounded-full px-4 py-2 text-sm font-semibold ${getStatusStyle(status)}`}
              >
                {status || "Unknown"}
              </span>

              <button
                type="button"
                onClick={downloadPayrollPDF}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Download PDF
              </button>
            </div>


            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-medium text-gray-500">
                  Gross Salary
                </p>

                <p className="mt-3 text-2xl font-bold text-gray-900">
                  {formatCurrency(grossSalary)}
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-medium text-gray-500">
                  Total Deductions
                </p>

                <p className="mt-3 text-2xl font-bold text-red-600">
                  {formatCurrency(totalDeduction)}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 shadow-sm">
                <p className="text-sm font-medium text-emerald-700">
                  Net Salary
                </p>

                <p className="mt-3 text-2xl font-bold text-emerald-700">
                  {formatCurrency(netSalary)}
                </p>
              </div>
            </div>


            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="mb-5 font-semibold text-gray-900">
                Payroll Breakdown
              </h3>

              <div className="space-y-4">
                <div className="flex justify-between border-b border-gray-100 pb-4">
                  <span className="text-sm text-gray-600">Gross Salary</span>

                  <span className="font-semibold text-gray-900">
                    {formatCurrency(grossSalary)}
                  </span>
                </div>

                <div className="flex justify-between border-b border-gray-100 pb-4">
                  <span className="text-sm text-gray-600">
                    Total Deductions
                  </span>

                  <span className="font-semibold text-red-600">
                    - {formatCurrency(totalDeduction)}
                  </span>
                </div>

                <div className="flex justify-between pt-1">
                  <span className="font-semibold text-gray-900">
                    Net Salary
                  </span>

                  <span className="text-xl font-bold text-emerald-700">
                    {formatCurrency(netSalary)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}


        {payrollList.length > 0 && (
          <div className="mb-6 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-6 py-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-semibold text-gray-900">
                  All Employees Payroll
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {getMonthName(payrollMonth)} {payrollYear}
                </p>
              </div>

              <span className="w-fit rounded-full bg-blue-50 px-3 py-1.5 text-sm font-semibold text-blue-700">
                {payrollList.length} Records
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px]">
                <thead>
                  <tr>
                    <th className={tableHeading}>Payroll ID</th>
                    <th className={tableHeading}>Employee ID</th>
                    <th className={tableHeading}>Gross Salary</th>
                    <th className={tableHeading}>Deductions</th>
                    <th className={tableHeading}>Net Salary</th>
                    <th className={tableHeading}>Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {payrollList.map((item, index) => {
                    const itemStatus = getField(item, "status", "Status");

                    return (
                      <tr
                        key={getField(item, "payRollId", "PayRollId") ?? index}
                        className="transition hover:bg-slate-50"
                      >
                        <td className={tableCell}>
                          {getField(item, "payRollId", "PayRollId")}
                        </td>

                        <td
                          className={`${tableCell} font-medium text-gray-900`}
                        >
                          {getField(item, "employeeId", "EmployeeId")}
                        </td>

                        <td className={tableCell}>
                          {formatCurrency(
                            getField(item, "grossSalary", "GrossSalary"),
                          )}
                        </td>

                        <td className={`${tableCell} text-red-600`}>
                          {formatCurrency(
                            getField(item, "totalDeduction", "TotalDeduction"),
                          )}
                        </td>

                        <td
                          className={`${tableCell} font-semibold text-emerald-700`}
                        >
                          {formatCurrency(
                            getField(item, "netSalary", "NetSalary"),
                          )}
                        </td>

                        <td className={tableCell}>
                          <span
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(itemStatus)}`}
                          >
                            {itemStatus || "Unknown"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}


        {showPaidPayroll && (
          <div className="mb-6 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-6 py-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-semibold text-gray-900">
                  Paid Payroll Records
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {getMonthName(payrollMonth)} {payrollYear}
                </p>
              </div>

              <span className="w-fit rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700">
                {paidPayroll.length} Paid Records
              </span>
            </div>

            {paidPayrollLoading ? (
              <div className="p-10 text-center text-sm text-gray-500">
                Loading paid payroll records...
              </div>
            ) : paidPayroll.length === 0 ? (
              <div className="p-10 text-center">
                <p className="font-semibold text-gray-800">
                  No Paid Payroll Records
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  No paid payroll records were found for this period.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[950px]">
                  <thead>
                    <tr>
                      <th className={tableHeading}>Payroll ID</th>
                      <th className={tableHeading}>Employee ID</th>
                      <th className={tableHeading}>Month</th>
                      <th className={tableHeading}>Year</th>
                      <th className={tableHeading}>Gross Salary</th>
                      <th className={tableHeading}>Deduction</th>
                      <th className={tableHeading}>Net Salary</th>
                      <th className={tableHeading}>Status</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {paidPayroll.map((item, index) => {
                      const itemStatus = getField(item, "status", "Status");

                      return (
                        <tr
                          key={
                            getField(item, "payRollId", "PayRollId") ?? index
                          }
                          className="transition hover:bg-slate-50"
                        >
                          <td className={tableCell}>
                            {getField(item, "payRollId", "PayRollId")}
                          </td>

                          <td
                            className={`${tableCell} font-medium text-gray-900`}
                          >
                            {getField(item, "employeeId", "EmployeeId")}
                          </td>

                          <td className={tableCell}>
                            {getField(item, "payRollMonth", "PayRollMonth") ??
                              getMonthName(payrollMonth)}
                          </td>

                          <td className={tableCell}>
                            {getField(item, "payRollYear", "PayRollYear") ??
                              payrollYear}
                          </td>

                          <td className={tableCell}>
                            {formatCurrency(
                              getField(item, "grossSalary", "GrossSalary"),
                            )}
                          </td>

                          <td className={`${tableCell} text-red-600`}>
                            {formatCurrency(
                              getField(
                                item,
                                "totalDeduction",
                                "TotalDeduction",
                              ),
                            )}
                          </td>

                          <td
                            className={`${tableCell} font-semibold text-emerald-700`}
                          >
                            {formatCurrency(
                              getField(item, "netSalary", "NetSalary"),
                            )}
                          </td>

                          <td className={tableCell}>
                            <span
                              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(itemStatus)}`}
                            >
                              {itemStatus || "Unknown"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}


        {!payroll &&
          payrollList.length === 0 &&
          !showPaidPayroll &&
          !payrollError &&
          !payrollLoading && (
            <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-2xl font-bold text-blue-600">
                ₹
              </div>

              <h3 className="font-semibold text-gray-900">
                No Payroll Report Selected
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                Search for an employee, view all payroll records, or view paid
                payroll records for the selected month.
              </p>
            </div>
          )}
      </div>
    </div>
  );
}

export default Payroll;
