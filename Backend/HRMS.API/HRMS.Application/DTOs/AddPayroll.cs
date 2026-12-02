using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HRMS.Application.DTOs
{
  
    public class AddPayroll
    {
        public int EmployeeId { get; set; }
        public int PayRollMonth { get; set; }
        public int PayRollYear { get; set; }
        public decimal TotalDeduction { get; set; }
    }
}
