
using MailKit;
using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Configuration;
using MimeKit;

namespace HRMS.Infrastructure.Services
{
    public class EmailService
    {
        private readonly IConfiguration _configuration;

        public EmailService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public async Task SendOtpEmailAsync(string email, string otp)
        {
            var message = new MimeKit.MimeMessage();

            // Sender
            message.From.Add(new MimeKit.MailboxAddress(
                _configuration["EmailSettings:SenderName"],
                _configuration["EmailSettings:SenderEmail"]
            ));

            // Receiver
            message.To.Add(MimeKit.MailboxAddress.Parse(email));

            // Subject
            message.Subject = "HRMS Email Verification";

            // Email Body
            message.Body = new MimeKit.TextPart("plain")
            {
                Text = $"Your HRMS email verification code is {otp}. " +
                       "It expires in 5 minutes."
            };

            using (var client = new MailKit.Net.Smtp.SmtpClient())
            {
                // Connect to Gmail SMTP
                await client.ConnectAsync(
                    _configuration["EmailSettings:SmtpServer"],
                    int.Parse(_configuration["EmailSettings:Port"]!),
                    SecureSocketOptions.StartTls
                );

                // Gmail Authentication
                await client.AuthenticateAsync(
                    _configuration["EmailSettings:SenderEmail"],
                    _configuration["EmailSettings:Password"]
                );

                // Send Email
                await client.SendAsync(message);

                // Disconnect
                await client.DisconnectAsync(true);
            }
        }
    }
}
