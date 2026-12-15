package com.marriage.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Async
    public void sendEmail(String to, String subject, String body) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject(subject);
        message.setText(body);
        mailSender.send(message);
    }

    @Async
    public void sendVerificationEmail(String to, String token) {
        String subject = "Verify your email - Marriage Matchmaker";
        String body = "Please click the link below to verify your email address:\n\n"
                + "http://localhost:8080/api/auth/verify?token=" + token;
        sendEmail(to, subject, body);
    }

    @Async
    public void sendMatchNotification(String to, String matchedUserName) {
        String subject = "You have a new match!";
        String body = "Congratulations! You have been matched with " + matchedUserName
                + ". Log in to start a conversation.";
        sendEmail(to, subject, body);
    }

    @Async
    public void sendSubscriptionConfirmation(String to, String tier) {
        String subject = "Subscription Confirmed - " + tier;
        String body = "Your " + tier
                + " subscription has been activated. Thank you for choosing Marriage Matchmaker!";
        sendEmail(to, subject, body);
    }
}
