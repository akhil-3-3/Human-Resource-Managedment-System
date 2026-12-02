using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HRMS.Application.DTOs
{
    public class EmployeeAttendanceDTO2
    {
        public DateTime WorkDate { get; set; }
        public TimeSpan? CheckIn { get; set; }
        public TimeSpan? CheckOut { get; set; }
        public int? WorkingMinutes { get; set; }
        public string AttendanceStatus { get; set; } = string.Empty;
    }
}
