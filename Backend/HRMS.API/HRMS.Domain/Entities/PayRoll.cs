namespace HRMS.Domain.Entities
{
    public class PayRoll
    {
        public int PayRollId {  get; set; }
        public int EmployeeId { get; set; }
        public int PayRollMonth { get; set; }
        public int PayRollYear { get; set; }
        public decimal GrossSalary { get; set; }
        public decimal TotalDeduction   { get; set; }
        public decimal NetSalary { get; set; }
        public string Status { get; set; }

    }
}
