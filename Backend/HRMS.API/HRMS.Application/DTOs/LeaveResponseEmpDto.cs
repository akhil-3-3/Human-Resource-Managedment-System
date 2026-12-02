using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HRMS.Application.DTOs
{
    
    public class LeaveResponseEmpDto
    {
        public int LeaveId { get; set; }
        public DateTime FromDate { get; set; }
        public DateTime ToDate { get; set; }
        public string Reason { get; set; }
        public string Status { get; set; }
        public string? ApprovedBy { get; set; }
        public string? Remarks { get; set; }
        public string LeaveTypeName { get; set; }
        public string DepartmentName { get; set; } = string.Empty;
    }
}
