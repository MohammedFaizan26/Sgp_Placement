package com.polytechnic.placement.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    public void sendRegistrationEmail(String toEmail, String studentName, String registerNo) throws Exception {
        System.out.println("DEBUG: Attempting to send registration email to: " + toEmail);
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("mdfaizan2526201@gmail.com");
            message.setTo(toEmail);
            message.setSubject("Registration Successful - SGP Placement Portal");
            
            String content = String.format(
                "Dear %s,\n\n" +
                "Congratulations! You have successfully registered on the Sanjay Gandhi Polytechnic Placement Portal.\n\n" +
                "Your Details:\n" +
                "Register Number: %s\n\n" +
                "You can now log in and complete your student profile to stay updated on upcoming recruitment drives.\n\n" +
                "Best Regards,\n" +
                "Placement Cell,\n" +
                "Sanjay Gandhi Polytechnic",
                studentName, registerNo
            );
            
            message.setText(content);
            mailSender.send(message);
            System.out.println("Registration email sent successfully to: " + toEmail);
        } catch (Exception e) {
            System.err.println("Error sending registration email: " + e.getMessage());
            throw e;
        }
    }

    public void sendForgotPasswordEmail(String toEmail, String originalPassword) throws Exception {
        System.out.println("DEBUG: Sending forgot password email to: " + toEmail);
        try {
            System.out.println("DEBUG: Preparing SimpleMailMessage...");
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("mdfaizan2526201@gmail.com");
            message.setTo(toEmail);
            message.setSubject("Password Recovery - SGP Placement Portal");
            
            String content = String.format(
                "Dear User,\n\n" +
                "You have requested to retrieve your password for the SGP Placement Portal.\n\n" +
                "Your original password is: %s\n\n" +
                "Please use this password to log in to your account.\n\n" +
                "Best Regards,\n" +
                "Placement Cell,\n" +
                "Sanjay Gandhi Polytechnic",
                originalPassword
            );
            
            message.setText(content);
            System.out.println("DEBUG: Starting mailSender.send()...");
            mailSender.send(message);
            System.out.println("DEBUG: mailSender.send() successfully completed for: " + toEmail);
        } catch (Exception e) {
            System.err.println("DEBUG ERROR: Failed in mailSender.send(): " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }
}
