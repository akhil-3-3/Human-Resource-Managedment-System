namespace HRMS.Domain.Entities
{
    public class Documents
    {
        public int DocumentId { get; set; }
        public int EmployeeId { get; set; }
        public string Filename { get; set; } = string.Empty;
        public string Filetype { get; set; } = string.Empty;
        public string StoragePath {  get; set; } = string.Empty;
        public DateOnly UploadedAt { get; set; }

    }
}
