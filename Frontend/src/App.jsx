import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./Components/Login";
import Dashboard from "./Components/Dashboard";
import Employees from "./Components/Employees";
import Departments from "./Components/Departments";
import Attendance from "./Components/Attendance";

import MainLayout from "./Components/MainLayout";
import EmployeeRegister from "./Components/EmployeeRegister";
import EmployeeDashboard from "./Components/EmployeeDashboard";
import LeaveRequests from "./Components/LeaveRequests";
import Payroll from "./Components/Payroll";
import Salary from "./Components/Salary";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/employee-dashboard" element={<EmployeeDashboard />} />
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/employees" element={<Employees />} />
          <Route path="/departments" element={<Departments />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/register" element={<EmployeeRegister />} />
          <Route path="/leave-requests" element={<LeaveRequests />} />
          <Route path="/payroll" element={<Payroll />} />
          <Route path="/salary" element={<Salary />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
