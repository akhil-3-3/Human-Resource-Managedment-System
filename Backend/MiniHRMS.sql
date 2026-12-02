

SELECT lr.LeaveId, lr.FromDate, lr.ToDate,lr.Reason, lr.Status, lr.ApprovedBy, lr.Remarks, lt.LeaveTypeName
                FROM LeaveRequests lr join LeaveTypes lt on lr.LeaveTypeId = lt.LeaveTypeId
                WHERE EmployeeId = 5
                ORDER BY LeaveId DESC


IF DB_ID('MiniHRMS_DB') IS NULL
BEGIN
    EXEC('CREATE DATABASE MiniHRMS_DB');
END;
GO

USE MiniHRMS_DB;
GO

WITH LatestSalary AS
(
    SELECT *,
           ROW_NUMBER() OVER
           (
               PARTITION BY EmployeeId
               ORDER BY EffectiveFrom DESC, SalaryStructureId DESC
           ) AS RowNum
    FROM SalaryStructures
)
SELECT
    ss.EmployeeId
   
FROM LatestSalary ss
LEFT JOIN Payroll p
    ON ss.EmployeeId = p.EmployeeId
    AND p.Status IS NULL
    AND p.PayRollMonth = 11
    AND p.PayRollYear = 2026
WHERE ss.RowNum = 1;

WITH LatestSalary AS
(
    SELECT *,
           ROW_NUMBER() OVER
           (
               PARTITION BY EmployeeId
               ORDER BY EffectiveFrom DESC, SalaryStructureId DESC
           ) AS RowNum
    FROM SalaryStructures
)
SELECT
    ss.EmployeeId,
    p.PayRollId,
    p.GrossSalary,
    p.TotalDeduction,
    p.NetSalary,
    p.Status
FROM LatestSalary ss
INNER JOIN Payroll p
    ON ss.EmployeeId = p.EmployeeId
WHERE ss.RowNum = 1
  AND p.Status = 'Paid'
  AND p.PayRollMonth = 11
  AND p.PayRollYear = 2026;


SELECT * FROM Payroll;
ALTER TABLE SalaryStructures
DROP COLUMN Deductions;

ALTER TABLE SalaryStructures
DROP CONSTRAINT DF__SalaryStr__Deduc__693CA210;

ALTER TABLE SalaryStructures
DROP CONSTRAINT CK_SalaryStructures_Values;

ALTER TABLE SalaryStructures
DROP COLUMN Deductions;

select * from SalaryStructures;
INSERT INTO PayRoll
(
    EmployeeId,
    PayRollMonth,
    PayRollYear,
    GrossSalary,
    TotalDeduction,
    NetSalary,
    Status
)
VALUES
(5, 11, 2026, 62000, 2000.00, 60000.00, 'Paid'); -- paid, pending, un-paid




   WITH LatestSalary AS
        (
            SELECT *,
                   ROW_NUMBER() OVER
                   (
                       PARTITION BY EmployeeId
                       ORDER BY EffectiveFrom DESC, SalaryStructureId DESC
                   ) AS RowNum
            FROM SalaryStructures
        )
        SELECT *
        FROM LatestSalary ss
        LEFT JOIN Payroll p
            ON ss.EmployeeId = p.EmployeeId
            
            AND p.PayRollMonth = 11
            AND p.PayRollYear = 2026
        WHERE ss.RowNum = 1 AND p.Status IS NULL

CREATE TABLE Departments
(
    DepartmentId INT PRIMARY KEY IDENTITY(1,1),

    DepartmentHeadId INT NULL,

    DepartmentName VARCHAR(50) NOT NULL UNIQUE,

    IsActive BIT NOT NULL DEFAULT 1
);
GO



CREATE TABLE Designations
(
    DesignationId INT PRIMARY KEY IDENTITY(1,1),

    DepartmentId INT NOT NULL,

    DesignationName VARCHAR(50) NOT NULL,

    IsActive BIT NOT NULL DEFAULT 1,

    CONSTRAINT FK_Designations_Departments
        FOREIGN KEY (DepartmentId)
        REFERENCES Departments(DepartmentId)
);
GO




CREATE SEQUENCE EmployeeCodeSequence
    START WITH 1
    INCREMENT BY 1;
GO




CREATE TABLE Employees
(
    EmployeeId INT PRIMARY KEY IDENTITY(1,1),

    DepartmentId INT NOT NULL,

    DesignationId INT NOT NULL,

    EmployeeCode VARCHAR(30) NOT NULL UNIQUE
        CONSTRAINT DF_Employees_EmployeeCode
        DEFAULT
        (
            'EMP' +
            RIGHT(
                '00000' +
                CAST(
                    NEXT VALUE FOR EmployeeCodeSequence
                    AS VARCHAR(5)
                ),
                5
            )
        ),

    EmployeeName NVARCHAR(50) NOT NULL,

    Email VARCHAR(100) NOT NULL UNIQUE,

    Phone VARCHAR(15),

    JoiningDate DATE NOT NULL,

    Salary DECIMAL(10,2) NOT NULL,

    IsActive BIT NOT NULL DEFAULT 1,

    CONSTRAINT FK_Employees_Departments
        FOREIGN KEY (DepartmentId)
        REFERENCES Departments(DepartmentId),

    CONSTRAINT FK_Employees_Designations
        FOREIGN KEY (DesignationId)
        REFERENCES Designations(DesignationId),

    CONSTRAINT CK_Employees_Salary
        CHECK (Salary >= 0)
);
GO





ALTER TABLE Departments
ADD CONSTRAINT FK_Departments_Employees
FOREIGN KEY (DepartmentHeadId)
REFERENCES Employees(EmployeeId);
GO



CREATE TABLE Roles
(
    RoleId INT PRIMARY KEY IDENTITY(1,1),

    RoleName VARCHAR(50) NOT NULL UNIQUE
);
GO



CREATE TABLE Users
(
    UserId INT PRIMARY KEY IDENTITY(1,1),

    RoleId INT NOT NULL,

    EmployeeId INT NULL,

    UserName VARCHAR(50) NOT NULL UNIQUE,

    PasswordHash NVARCHAR(255) NOT NULL,

    CONSTRAINT FK_Users_Roles
        FOREIGN KEY (RoleId)
        REFERENCES Roles(RoleId),

    CONSTRAINT FK_Users_Employees
        FOREIGN KEY (EmployeeId)
        REFERENCES Employees(EmployeeId),

    CONSTRAINT UQ_Users_EmployeeId
        UNIQUE (EmployeeId)
);
GO


CREATE TABLE EmployeeAttendance
(
    AttendanceId INT PRIMARY KEY IDENTITY(1,1),

    EmployeeId INT NOT NULL,

    WorkDate DATE NOT NULL
        DEFAULT CAST(GETDATE() AS DATE),

    CheckIn TIME(0) NULL,

    CheckOut TIME(0) NULL,

    WorkingMinutes AS
    (
        DATEDIFF(MINUTE, CheckIn, CheckOut)
    ) PERSISTED,

    Status VARCHAR(20) NOT NULL DEFAULT 'Present',

    CONSTRAINT FK_EmployeeAttendance_Employees
        FOREIGN KEY (EmployeeId)
        REFERENCES Employees(EmployeeId)
);
GO




CREATE TABLE LeaveTypes
(
    LeaveTypeId INT PRIMARY KEY IDENTITY(1,1),

    LeaveTypeName VARCHAR(50) NOT NULL UNIQUE,

    AnnualAllowance SMALLINT NOT NULL,

    CONSTRAINT CK_LeaveTypes_AnnualAllowance
        CHECK (AnnualAllowance >= 0)
);
GO




CREATE TABLE LeaveRequests
(
    LeaveId INT PRIMARY KEY IDENTITY(1,1),

    EmployeeId INT NOT NULL,

    LeaveTypeId INT NOT NULL,

    FromDate DATETIME NOT NULL,

    ToDate DATETIME NOT NULL,

    Reason VARCHAR(MAX) NOT NULL,

    Status VARCHAR(20) NOT NULL DEFAULT 'Pending',

    ApprovedBy VARCHAR(30) NULL,

    Remarks VARCHAR(100) NULL,

    CONSTRAINT FK_LeaveRequests_Employees
        FOREIGN KEY (EmployeeId)
        REFERENCES Employees(EmployeeId),

    CONSTRAINT FK_LeaveRequests_LeaveTypes
        FOREIGN KEY (LeaveTypeId)
        REFERENCES LeaveTypes(LeaveTypeId),

    CONSTRAINT CK_LeaveRequests_Dates
        CHECK (ToDate >= FromDate),

    CONSTRAINT CK_LeaveRequests_Status
        CHECK (Status IN ('Pending', 'Approved', 'Rejected'))
);
GO



CREATE TABLE LeaveBalances
(
    EmployeeId INT NOT NULL,

    LeaveTypeId INT NOT NULL,

    Year INT NOT NULL,

    OpeningBalance DECIMAL(5,2) NOT NULL,

    UsedDays DECIMAL(5,2) NOT NULL
        DEFAULT 0,

    AvailableDays DECIMAL(5,2) NOT NULL,

    CONSTRAINT PK_LeaveBalances
        PRIMARY KEY (EmployeeId, LeaveTypeId, Year),

    CONSTRAINT FK_LeaveBalances_Employees
        FOREIGN KEY (EmployeeId)
        REFERENCES Employees(EmployeeId),

    CONSTRAINT FK_LeaveBalances_LeaveTypes
        FOREIGN KEY (LeaveTypeId)
        REFERENCES LeaveTypes(LeaveTypeId),

    CONSTRAINT CK_LeaveBalances_Values
        CHECK
        (
            OpeningBalance >= 0
            AND UsedDays >= 0
            AND AvailableDays >= 0
        )
);
GO


WITH LatestSalary AS
        (
            SELECT *,
                   ROW_NUMBER() OVER
                   (
                       PARTITION BY EmployeeId
                       ORDER BY EffectiveFrom DESC, SalaryStructureId DESC
                   ) AS RowNum
            FROM SalaryStructures
        )
        SELECT
            ss.EmployeeId,
            p.PayRollId,
            p.GrossSalary,
            p.TotalDeduction,
            p.NetSalary,
            p.Status
        FROM LatestSalary ss
        INNER JOIN Payroll p
            ON ss.EmployeeId = p.EmployeeId
        WHERE ss.RowNum = 1
          AND p.Status = 'Paid'
          AND p.PayRollMonth = 
          AND p.PayRollYear = @Year;



CREATE TABLE SalaryStructures
(
    SalaryStructureId INT PRIMARY KEY IDENTITY(1,1),

    EmployeeId INT NOT NULL,

    Basic DECIMAL(18,2) NOT NULL,

    HRA DECIMAL(18,2) NOT NULL DEFAULT 0,

    Allowance DECIMAL(18,2) NOT NULL DEFAULT 0,

    Deductions DECIMAL(18,2) NOT NULL DEFAULT 0,

    EffectiveFrom DATE NOT NULL,

    CONSTRAINT FK_SalaryStructures_Employees
        FOREIGN KEY (EmployeeId)
        REFERENCES Employees(EmployeeId),

    CONSTRAINT CK_SalaryStructures_Values
        CHECK
        (
            Basic >= 0
            AND HRA >= 0
            AND Allowance >= 0
            AND Deductions >= 0
        )
);
GO




CREATE TABLE PayRoll
(
    PayRollId INT PRIMARY KEY IDENTITY(1,1),

    EmployeeId INT NOT NULL,

    PayRollMonth INT NOT NULL,

    PayRollYear INT NOT NULL,

    GrossSalary DECIMAL(10,2) NOT NULL,

    TotalDeduction DECIMAL(10,2) NOT NULL,

    NetSalary DECIMAL(10,2) NOT NULL,

    Status VARCHAR(20) NOT NULL DEFAULT 'Pending',

    CONSTRAINT FK_PayRoll_Employees
        FOREIGN KEY (EmployeeId)
        REFERENCES Employees(EmployeeId),

    CONSTRAINT UQ_PayRoll_Employee_Month_Year
        UNIQUE (EmployeeId, PayRollMonth, PayRollYear),

    CONSTRAINT CK_PayRoll_Month
        CHECK (PayRollMonth BETWEEN 1 AND 12),

    CONSTRAINT CK_PayRoll_Year
        CHECK (PayRollYear > 0),

    CONSTRAINT CK_PayRoll_Salary
        CHECK
        (
            GrossSalary >= 0
            AND TotalDeduction >= 0
            AND NetSalary >= 0
        )
);
GO



CREATE TABLE EmployeeDocuments
(
    DocumentId INT PRIMARY KEY IDENTITY(1,1),

    EmployeeId INT NOT NULL,

    FileName VARCHAR(50) NOT NULL,

    FileType VARCHAR(30) NOT NULL,

    StoragePath VARCHAR(500) NOT NULL,

    UploadedAt DATETIME NOT NULL DEFAULT GETDATE(),

    CONSTRAINT FK_EmployeeDocuments_Employees
        FOREIGN KEY (EmployeeId)
        REFERENCES Employees(EmployeeId)
);
GO

select * from LeaveBalances where DepartmentId=2
select * from ;
update Departments set DepartmentHeadId=6 where DepartmentId=4;



CREATE TABLE AuditLogs
(
    AuditId INT PRIMARY KEY IDENTITY(1,1),

    UserId INT NOT NULL,

    Action VARCHAR(50) NOT NULL,

    EntityName VARCHAR(50) NOT NULL,

    EntityId INT NOT NULL,

    CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),

    CONSTRAINT FK_AuditLogs_Users
        FOREIGN KEY (UserId)
        REFERENCES Users(UserId)
);
GO





CREATE TABLE EmployeeAuditLogs
(
    AuditId INT PRIMARY KEY IDENTITY(1,1),

    EmployeeId INT NOT NULL,

    EmployeeName NVARCHAR(50) NULL,

    DepartmentName VARCHAR(50) NULL,

    Activity VARCHAR(50) NOT NULL,

    Status VARCHAR(20) NOT NULL,

    CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE()
);
GO



CREATE INDEX IX_Employees_DepartmentId
ON Employees(DepartmentId);
GO

CREATE INDEX IX_Employees_DesignationId
ON Employees(DesignationId);
GO

CREATE INDEX IX_EmployeeAttendance_EmployeeId_WorkDate
ON EmployeeAttendance(EmployeeId, WorkDate);
GO

CREATE INDEX IX_EmployeeAttendance_WorkDate
ON EmployeeAttendance(WorkDate);
GO

CREATE INDEX IX_LeaveRequests_EmployeeId_Status
ON LeaveRequests(EmployeeId, Status);
GO

CREATE INDEX IX_LeaveRequests_Status
ON LeaveRequests(Status);
GO

CREATE INDEX IX_LeaveRequests_FromDate_ToDate
ON LeaveRequests(FromDate, ToDate);
GO

CREATE INDEX IX_SalaryStructures_EmployeeId_EffectiveFrom
ON SalaryStructures(EmployeeId, EffectiveFrom);
GO

CREATE INDEX IX_PayRoll_PayRollYear_PayRollMonth
ON PayRoll(PayRollYear, PayRollMonth);
GO

CREATE INDEX IX_EmployeeDocuments_EmployeeId
ON EmployeeDocuments(EmployeeId);
GO

CREATE INDEX IX_AuditLogs_UserId
ON AuditLogs(UserId);
GO


   
USE MiniHRMS_DB;
GO

INSERT INTO Departments
(DepartmentHeadId, DepartmentName, IsActive)
VALUES
(NULL, 'IT', 1),
(NULL, 'HR', 1),
(NULL, 'Finance', 1),
(NULL, 'Marketing', 1);
GO




INSERT INTO Designations
(DepartmentId, DesignationName, IsActive)
VALUES
(1, 'Ethical Hacker', 1),
(1, 'Security Analyst', 1),
(2, 'Manager', 1),
(2, 'Organisor', 1),
(3, 'Accountant', 1),
(3, 'CMA', 1),
(4, 'Editor', 1),
(4, 'Sales Executive', 1);
GO




INSERT INTO Employees
(
    DepartmentId,
    DesignationId,
    EmployeeName,
    Email,
    Phone,
    JoiningDate,
    Salary,
    IsActive
)
VALUES
(1, 2, 'Rahul Raj', 'rahuln@company.com',
 '9876543211', '2022-05-15', 55000, 1),

(2, 3, 'Vishnu Das', 'vishnu@company.com',
 '9876543212', '2021-03-20', 70000, 1),

(2, 4, 'Anjali Menon', 'anjali@company.com',
 '9876543213', '2023-06-12', 30000, 1),

(3, 5, 'Sneha Nair', 'sneha@company.com',
 '9876543214', '2020-08-18', 60000, 1),

(3, 6, 'Akhil Raj', 'akhil@company.com',
 '9876543215', '2022-11-01', 32000, 1),

(4, 7, 'Manu Thomas', 'manu@company.com',
 '9876543216', '2020-02-10', 65000, 1),

(4, 8, 'Meera Krishnan', 'meera@company.com',
 '9876543217', '2023-04-05', 28000, 1);
GO



INSERT INTO Roles (RoleName)
VALUES
('Admin'),
('HR Manager'),
('Employee'),
('Accountant');
GO



INSERT INTO Users
(RoleId, EmployeeId, UserName, PasswordHash)
VALUES
(1, NULL, 'admin', 'Admin123'),
(2, 1, 'Rahul', 'RAHUL7589'),
(3, 2, 'Vishnu', 'VISHNHU65767'),
(3, 3, 'Anjali', 'ANJU6765'),
(4, 4, 'Sneha', 'SNEHA123'),
(3, 5, 'Akhil', 'AKHIL123'),
(2, 6, 'Manu', 'MANU8755'),
(3, 7, 'Meera', 'MEERA34556');
GO

update users set PasswordHash = '$2a$12$a9UjtZFrdEVJQrXD1gRUleUytQ2tDBw/nZRlQ9uwnUm1rv6x1.5Qe' where UserId = 1;
select * from Designations;
select * from EmployeeAttendance;
delete from EmployeeAttendance where AttendanceId=9;



INSERT INTO EmployeeAttendance
(EmployeeId, WorkDate, CheckIn, CheckOut, Status)
VALUES
(1, '2026-11-11', '09:10', '18:00', 'Present'),
(2, '2026-11-11', '09:00', '18:00', 'Present'),
(3, '2026-11-11', '09:15', '18:00', 'Present'),
(4, '2026-11-11', '09:00', '18:00', 'Present'),
(5, '2026-11-11', '09:30', '18:00', 'Present'),
(6, '2026-11-11', '09:00', '18:00', 'Present'),
(7, '2026-11-22', '09:13', '18:02', 'Present');
GO



INSERT INTO LeaveTypes
(LeaveTypeName, AnnualAllowance)
VALUES
('Halfday', 24),
('Paternity', 15),
('Casual', 3);
GO


select * from users;

INSERT INTO LeaveRequests
(
    EmployeeId,
    LeaveTypeId,
    FromDate,
    ToDate,
    Reason,
    Status,
    ApprovedBy,
    Remarks
)
VALUES
(1, 1, '2026-01-10', '2026-01-20',
 'Leg Fracture', 'Pending', 'Rahul', 'Get well soon'),

(3, 2, '2026-02-20', '2026-03-30',
 'Family Trip', 'Pending', 'Rahul', 'Enjoy your vacation'),

(4, 1, '2026-01-10', '2026-01-20',
 'Hand Fracture', 'Pending', 'Rahul', 'Take rest'),

(5, 3, '2026-01-10', '2026-01-20',
 'Headache', 'Pending', 'Meera', 'Take rest');
GO


INSERT INTO LeaveBalances
(
    EmployeeId,
    LeaveTypeId,
    Year,
    OpeningBalance,
    UsedDays,
    AvailableDays
)
VALUES
(1, 1, 2026, 10, 1, 9),
(3, 2, 2026, 40, 10, 30),
(4, 1, 2026, 10, 5, 5),
(5, 3, 2026, 10, 8, 2);
GO




INSERT INTO SalaryStructures
(
    EmployeeId,
    Basic,
    HRA,
    Allowance,
    Deductions,
    EffectiveFrom
)
VALUES
(1, 20000, 8000, 5000, 2000, '2026-01-01'),

(2, 32000, 12000, 8000, 3000, '2026-01-01'),

(3, 42000, 15000, 13000, 5000, '2026-01-01'),

(4, 18000, 7000, 5000, 1500, '2026-01-01'),

(5, 36000, 12000, 15000, 3000, '2026-01-01'),

(6, 19000, 7000, 8000, 2000, '2026-01-01'),

(7, 39000, 14000, 17000, 5000, '2026-01-01');
GO




INSERT INTO PayRoll
(
    EmployeeId,
    PayRollMonth,
    PayRollYear,
    GrossSalary,
    TotalDeduction,
    NetSalary,
    Status
)
VALUES
(1, 11, 2026, 33000, 2000, 31000, 'Pending'),

(2, 11, 2026, 52000, 3000, 49000, 'Pending'),

(3, 11, 2026, 70000, 5000, 65000, 'Pending'),

(4, 11, 2026, 30000, 1500, 28500, 'Pending'),

(5, 11, 2026, 63000, 3000, 60000, 'Pending'),

(6, 11, 2026, 34000, 2000, 32000, 'Pending'),

(7, 11, 2026, 70000, 5000, 65000, 'Pending');
GO



INSERT INTO EmployeeDocuments
(
    EmployeeId,
    FileName,
    FileType,
    StoragePath
)
VALUES
(1, 'Rahul_Resume.pdf', 'PDF',
 '/uploads/employees/EMP00001/Rahul_Resume.pdf'),

(2, 'Vishnu_Resume.pdf', 'PDF',
 '/uploads/employees/EMP00002/Vishnu_Resume.pdf'),

(3, 'Anjali_Resume.pdf', 'PDF',
 '/uploads/employees/EMP00003/Anjali_Resume.pdf'),

(4, 'Sneha_Resume.pdf', 'PDF',
 '/uploads/employees/EMP00004/Sneha_Resume.pdf'),

(5, 'Akhil_Resume.pdf', 'PDF',
 '/uploads/employees/EMP00005/Akhil_Resume.pdf'),

(6, 'Manu_Resume.pdf', 'PDF',
 '/uploads/employees/EMP00006/Manu_Resume.pdf'),

(7, 'Meera_Resume.pdf', 'PDF',
 '/uploads/employees/EMP00007/Meera_Resume.pdf');
GO




INSERT INTO AuditLogs
(
    UserId,
    Action,
    EntityName,
    EntityId
)
VALUES
(1, 'Login', 'Users', 1),
(2, 'Create', 'Employees', 1),
(2, 'Update', 'Employees', 2),
(3, 'Create', 'LeaveRequests', 1),
(4, 'View', 'PayRoll', 1),
(5, 'Create', 'LeaveRequests', 2);
GO




INSERT INTO EmployeeAuditLogs
(
    EmployeeId,
    EmployeeName,
    DepartmentName,
    Activity,
    Status
)
VALUES
(1, 'Rahul Raj', 'IT', 'New Employee Added', 'Active'),

(2, 'Vishnu Das', 'HR', 'New Employee Added', 'Active'),

(3, 'Anjali Menon', 'HR', 'New Employee Added', 'Active'),

(4, 'Sneha Nair', 'Finance', 'New Employee Added', 'Active'),

(5, 'Akhil Raj', 'Finance', 'New Employee Added', 'Active'),

(6, 'Manu Thomas', 'Marketing', 'New Employee Added', 'Active'),

(7, 'Meera Krishnan', 'Marketing', 'New Employee Added', 'Active');
GO


   select joiningdate from Employees where EmployeeId=5;
   update Employees set JoiningDate='2026-11-01' where EmployeeId=5;
 DECLARE @EmployeeId INT = 5;
DECLARE @PageNumber INT = 3;
DECLARE @PageSize INT = 10;

;WITH Dates AS
(
    SELECT TOP (@PageSize)
        DATEADD(
            DAY,
            -(N.Number + ((@PageNumber - 1) * @PageSize)),
            CAST(GETDATE() AS DATE)
        ) AS WorkDate
    FROM
    (
        SELECT ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) - 1 AS Number
        FROM sys.all_objects
    ) N
    CROSS JOIN Employees E
    WHERE E.EmployeeId = @EmployeeId
      AND DATEADD(
            DAY,
            -(N.Number + ((@PageNumber - 1) * @PageSize)),
            CAST(GETDATE() AS DATE)
          ) >= E.JoiningDate
    ORDER BY N.Number
)

SELECT
    D.WorkDate,
    A.CheckIn,
    A.CheckOut,
    A.WorkingMinutes,

    CASE
        WHEN EXISTS
        (
            SELECT 1
            FROM LeaveRequests L
            WHERE L.EmployeeId = @EmployeeId
              AND L.Status = 'Approved'
              AND D.WorkDate BETWEEN CAST(L.FromDate AS DATE)
                                 AND CAST(L.ToDate AS DATE)
        ) THEN 'Leave'

        WHEN A.AttendanceId IS NOT NULL THEN A.Status

        ELSE 'Absent'
    END AS AttendanceStatus

FROM Dates D

LEFT JOIN EmployeeAttendance A
    ON A.EmployeeId = @EmployeeId
    AND A.WorkDate = D.WorkDate

ORDER BY D.WorkDate DESC;


SELECT
    CASE
        WHEN JoiningDate <= CAST(GETDATE() AS DATE)
        THEN DATEDIFF(DAY, JoiningDate, CAST(GETDATE() AS DATE)) + 1
        ELSE 0
    END AS TotalRecords
FROM Employees
WHERE EmployeeId = @EmployeeId;


CREATE OR ALTER PROCEDURE dbo.ApproveLeaveRequest
(
    @LeaveId INT,
    @Status VARCHAR(20),
    @ApprovedBy NVARCHAR(100),
    @Remarks NVARCHAR(500) = NULL
)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE
        @EmployeeId INT,
        @LeaveTypeId INT,
        @FromDate DATE,
        @ToDate DATE,
        @CurrentStatus VARCHAR(20),
        @LeaveTypeName NVARCHAR(100),
        @AnnualAllowance DECIMAL(10,2),
        @LeaveDays DECIMAL(10,2),
        @Year INT;

    SET @Status = UPPER(LTRIM(RTRIM(@Status)));

    IF @Status NOT IN ('APPROVED', 'REJECTED')
    BEGIN
        SELECT 0 AS Success, 'Invalid status.' AS Message;
        RETURN;
    END;

    SET @Status =
        CASE WHEN @Status = 'APPROVED'
             THEN 'Approved'
             ELSE 'Rejected'
        END;

    BEGIN TRY
        BEGIN TRANSACTION;

        SELECT
            @EmployeeId = lr.EmployeeId,
            @LeaveTypeId = lr.LeaveTypeId,
            @FromDate = lr.FromDate,
            @ToDate = lr.ToDate,
            @CurrentStatus = lr.Status,
            @LeaveTypeName = lt.LeaveTypeName,
            @AnnualAllowance = lt.AnnualAllowance
        FROM LeaveRequests lr WITH (UPDLOCK, HOLDLOCK)
        INNER JOIN LeaveTypes lt
            ON lt.LeaveTypeId = lr.LeaveTypeId
        WHERE lr.LeaveId = @LeaveId;

        IF @EmployeeId IS NULL OR @CurrentStatus <> 'Pending'
            THROW 50001, 'Leave request not found or already processed.', 1;

        IF @Status = 'Approved'
        BEGIN
            IF @FromDate > @ToDate
                THROW 50002, 'Invalid leave dates.', 1;

            IF YEAR(@FromDate) <> YEAR(@ToDate)
                THROW 50003, 'Cross-year leave is not supported.', 1;

            IF @AnnualAllowance <= 0
                THROW 50004, 'Invalid annual leave allowance.', 1;

            SET @LeaveDays =
                CASE
                    WHEN LOWER(@LeaveTypeName) = 'halfday'
                         AND @FromDate = @ToDate
                        THEN 0.5
                    WHEN LOWER(@LeaveTypeName) = 'halfday'
                        THEN NULL
                    ELSE DATEDIFF(DAY, @FromDate, @ToDate) + 1
                END;

            IF @LeaveDays IS NULL
                THROW 50005, 'Half-day leave must be for one date.', 1;

            SET @Year = YEAR(@FromDate);

            IF EXISTS
            (
                SELECT 1
                FROM LeaveRequests WITH (UPDLOCK, HOLDLOCK)
                WHERE EmployeeId = @EmployeeId
                  AND LeaveId <> @LeaveId
                  AND Status = 'Approved'
                  AND FromDate <= @ToDate
                  AND ToDate >= @FromDate
            )
                THROW 50006, 'Overlapping approved leave exists.', 1;

            IF NOT EXISTS
            (
                SELECT 1
                FROM LeaveBalances WITH (UPDLOCK, HOLDLOCK)
                WHERE EmployeeId = @EmployeeId
                  AND LeaveTypeId = @LeaveTypeId
                  AND [Year] = @Year
            )
            BEGIN
                INSERT INTO LeaveBalances
                (
                    EmployeeId,
                    LeaveTypeId,
                    [Year],
                    OpeningBalance,
                    UsedDays,
                    AvailableDays
                )
                VALUES
                (
                    @EmployeeId,
                    @LeaveTypeId,
                    @Year,
                    @AnnualAllowance,
                    0,
                    @AnnualAllowance
                );
            END;

            UPDATE LeaveBalances
            SET
                UsedDays = UsedDays + @LeaveDays,
                AvailableDays = AvailableDays - @LeaveDays
            WHERE EmployeeId = @EmployeeId
              AND LeaveTypeId = @LeaveTypeId
              AND [Year] = @Year
              AND AvailableDays >= @LeaveDays;

            IF @@ROWCOUNT = 0
                THROW 50007, 'Insufficient leave balance.', 1;
        END;

        UPDATE LeaveRequests
        SET
            Status = @Status,
            ApprovedBy = @ApprovedBy,
            Remarks = @Remarks
        WHERE LeaveId = @LeaveId
          AND Status = 'Pending';

        IF @@ROWCOUNT = 0
            THROW 50008, 'Unable to update leave request.', 1;

        COMMIT TRANSACTION;

        SELECT
            CAST(1 AS BIT) AS Success,
            CONCAT('Leave request ', @Status, ' successfully.') AS Message;

    END TRY
    BEGIN CATCH

        IF XACT_STATE() <> 0
            ROLLBACK TRANSACTION;

        THROW;

    END CATCH
END;
GO
