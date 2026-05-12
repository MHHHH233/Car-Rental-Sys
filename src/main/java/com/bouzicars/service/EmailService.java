package com.bouzicars.service;

import com.bouzicars.config.PropertiesLoader;
import jakarta.mail.*;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.UnsupportedEncodingException;
import java.util.Properties;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);
    
    // Use an executor service to send emails asynchronously so we don't block the API response
    private static final ExecutorService emailExecutor = Executors.newFixedThreadPool(5);
    
    private final String username;
    private final String password;
    private final Session session;

    public EmailService() {
        this.username = PropertiesLoader.getProperty("mail.user");
        this.password = PropertiesLoader.getProperty("mail.password");

        Properties props = new Properties();
        props.put("mail.smtp.auth", PropertiesLoader.getProperty("mail.smtp.auth"));
        props.put("mail.smtp.starttls.enable", PropertiesLoader.getProperty("mail.smtp.starttls.enable"));
        props.put("mail.smtp.host", PropertiesLoader.getProperty("mail.smtp.host"));
        props.put("mail.smtp.port", PropertiesLoader.getProperty("mail.smtp.port"));
        
        // Timeout settings
        props.put("mail.smtp.connectiontimeout", "5000");
        props.put("mail.smtp.timeout", "5000");

        this.session = Session.getInstance(props, new Authenticator() {
            @Override
            protected PasswordAuthentication getPasswordAuthentication() {
                return new PasswordAuthentication(username, password);
            }
        });
    }

    public void sendEmailAsync(String to, String subject, String htmlContent) {
        if (username == null || username.isEmpty() || password == null || password.isEmpty()) {
            logger.warn("Skipping email sending: mail.user or mail.password is not configured in application.properties");
            return;
        }

        emailExecutor.submit(() -> {
            try {
                Message message = new MimeMessage(session);
                
                // Set From address with a display name
                try {
                    message.setFrom(new InternetAddress(username, "BouziCars Reservations"));
                } catch (UnsupportedEncodingException e) {
                    message.setFrom(new InternetAddress(username));
                }

                message.setRecipients(Message.RecipientType.TO, InternetAddress.parse(to));
                message.setSubject(subject);
                message.setContent(htmlContent, "text/html; charset=utf-8");

                Transport.send(message);
                logger.info("Email sent successfully to {}", to);
            } catch (MessagingException e) {
                logger.error("Failed to send email to {}: {}", to, e.getMessage());
            } catch (Exception e) {
                logger.error("Unexpected error sending email to {}", to, e);
            }
        });
    }

    public void sendReservationConfirmation(String email, String fullname, String carName, String dates) {
        String html = "<div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px; background-color: #f9f9f9;\">" +
                      "<div style=\"text-align: center; margin-bottom: 20px;\">" +
                      "<h1 style=\"color: #2c3e50; margin: 0;\">BouziCars</h1>" +
                      "</div>" +
                      "<div style=\"background-color: #ffffff; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);\">" +
                      "<h2 style=\"color: #34495e; margin-top: 0;\">Hello " + fullname + ",</h2>" +
                      "<p style=\"color: #555; line-height: 1.6;\">Your reservation for <strong style=\"color: #2980b9;\">" + carName + "</strong> has been received and is currently <span style=\"background-color: #f39c12; color: white; padding: 3px 8px; border-radius: 4px; font-weight: bold;\">PENDING</span>.</p>" +
                      "<p style=\"color: #555; line-height: 1.6;\"><strong>Dates:</strong> " + dates + "</p>" +
                      "<p style=\"color: #555; line-height: 1.6;\">We will review your documents and confirm the reservation shortly.</p>" +
                      "</div>" +
                      "<div style=\"text-align: center; margin-top: 20px; color: #888; font-size: 12px;\">" +
                      "<p>Thank you,<br/><strong>BouziCars Team</strong></p>" +
                      "</div>" +
                      "</div>";
        sendEmailAsync(email, "BouziCars - Reservation Received", html);
    }
    
    public void sendReservationStatusUpdate(String email, String fullname, String newStatus) {
        String statusColor = newStatus.equalsIgnoreCase("CONFIRMED") ? "#27ae60" : 
                             (newStatus.equalsIgnoreCase("REJECTED") || newStatus.equalsIgnoreCase("CANCELLED") ? "#e74c3c" : "#f39c12");
        
        String html = "<div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px; background-color: #f9f9f9;\">" +
                      "<div style=\"text-align: center; margin-bottom: 20px;\">" +
                      "<h1 style=\"color: #2c3e50; margin: 0;\">BouziCars</h1>" +
                      "</div>" +
                      "<div style=\"background-color: #ffffff; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);\">" +
                      "<h2 style=\"color: #34495e; margin-top: 0;\">Hello " + fullname + ",</h2>" +
                      "<p style=\"color: #555; line-height: 1.6;\">The status of your reservation has been updated to: <span style=\"background-color: " + statusColor + "; color: white; padding: 4px 10px; border-radius: 4px; font-weight: bold;\">" + newStatus.toUpperCase() + "</span>.</p>" +
                      "</div>" +
                      "<div style=\"text-align: center; margin-top: 20px; color: #888; font-size: 12px;\">" +
                      "<p>Thank you,<br/><strong>BouziCars Team</strong></p>" +
                      "</div>" +
                      "</div>";
        sendEmailAsync(email, "BouziCars - Reservation Update", html);
    }
}
