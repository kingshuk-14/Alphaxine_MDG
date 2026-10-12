package com.alphaxine.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender javaMailSender;

    public void sendWelcomeEmail(String fromEmail, String toEmail, String username, String password, String loginUrl) {
        if (toEmail == null || toEmail.trim().isEmpty()) {
            return;
        }

        try {
            MimeMessage message = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(toEmail);
            
            // Note: Gmail SMTP often rewrites the 'From' address to the authenticated account,
            // but we can set the Reply-To or From here.
            helper.setFrom(fromEmail);
            helper.setReplyTo(fromEmail);

            helper.setSubject("Welcome to MDM - Your Account has been Created");

            String htmlContent = String.format(
                "<html>" +
                "<body style='font-family: Arial, sans-serif; color: #333; line-height: 1.6; padding: 20px;'>" +
                "  <div style='max-width: 600px; margin: 0 auto; border: 1px solid #eaeaea; border-radius: 8px; overflow: hidden;'>" +
                "    <div style='background-color: #f8fafc; padding: 20px; text-align: center; border-bottom: 1px solid #eaeaea;'>" +
                "      <h2 style='margin: 0; color: #0f172a;'>Welcome to MDM</h2>" +
                "    </div>" +
                "    <div style='padding: 30px;'>" +
                "      <p>Dear <strong>%s</strong>,</p>" +
                "      <p>Your account has been created by the superadmin. Below are your login credentials:</p>" +
                "      <div style='background-color: #f1f5f9; padding: 15px; border-radius: 6px; margin: 20px 0;'>" +
                "        <p style='margin: 5px 0;'><strong>Username:</strong> %s</p>" +
                "        <p style='margin: 5px 0;'><strong>Password:</strong> %s</p>" +
                "      </div>" +
                "      <p style='color: #ef4444; font-size: 0.9em;'><em>Note: For security reasons, you will be required to change your password after your first login.</em></p>" +
                "      <div style='text-align: center; margin-top: 30px;'>" +
                "        <a href='%s' style='background-color: #d97706; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: bold; display: inline-block;'>Log In Now</a>" +
                "      </div>" +
                "    </div>" +
                "    <div style='background-color: #f8fafc; padding: 15px; text-align: center; border-top: 1px solid #eaeaea; font-size: 0.85em; color: #64748b;'>" +
                "      <p style='margin: 0;'>This is an automated message, please do not reply directly to this email unless necessary.</p>" +
                "    </div>" +
                "  </div>" +
                "</body>" +
                "</html>",
                username, username, password, loginUrl
            );

            helper.setText(htmlContent, true);

            javaMailSender.send(message);

        } catch (Exception e) {
            System.err.println("Failed to send welcome email: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
