package com.marriage.service;

import com.marriage.entity.Payment;
import com.marriage.entity.SubscriptionTier;
import com.marriage.entity.User;
import com.marriage.repository.PaymentRepository;
import com.marriage.repository.UserRepository;
import com.stripe.Stripe;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.model.Event;
import com.stripe.model.checkout.Session;
import com.stripe.net.Webhook;
import com.stripe.param.checkout.SessionCreateParams;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class StripeService {

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private UserRepository userRepository;

    @Value("${stripe.secret-key}")
    private String secretKey;

    @Value("${stripe.webhook-secret}")
    private String webhookSecret;

    @Value("${stripe.price.basic}")
    private String basicPriceId;

    @Value("${stripe.price.premium}")
    private String premiumPriceId;

    @Value("${stripe.price.vip}")
    private String vipPriceId;

    @PostConstruct
    public void init() {
        Stripe.apiKey = secretKey;
    }

    @Transactional
    public String createCheckoutSession(Long userId, String tier) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (secretKey == null || secretKey.contains("placeholder")) {
            return createMockSubscription(user, tier);
        }

        String priceId;
        switch (tier.toUpperCase()) {
            case "BASIC":
                priceId = basicPriceId;
                break;
            case "PREMIUM":
                priceId = premiumPriceId;
                break;
            case "VIP":
                priceId = vipPriceId;
                break;
            default:
                throw new RuntimeException("Invalid tier: " + tier);
        }

        SessionCreateParams params = SessionCreateParams.builder()
                .setMode(SessionCreateParams.Mode.SUBSCRIPTION)
                .setSuccessUrl("http://localhost:8080/api/payments/success?session_id={CHECKOUT_SESSION_ID}")
                .setCancelUrl("http://localhost:8080/api/payments/cancel")
                .addLineItem(
                        SessionCreateParams.LineItem.builder()
                                .setPrice(priceId)
                                .setQuantity(1L)
                                .build()
                )
                .putMetadata("userId", userId.toString())
                .putMetadata("tier", tier.toUpperCase())
                .build();

        try {
            Session session = Session.create(params);

            Payment payment = Payment.builder()
                    .userId(userId)
                    .stripeSessionId(session.getId())
                    .status("pending")
                    .tier(SubscriptionTier.valueOf(tier.toUpperCase()))
                    .amount(BigDecimal.ZERO)
                    .createdAt(LocalDateTime.now())
                    .build();
            paymentRepository.save(payment);

            return session.getUrl();
        } catch (Exception e) {
            throw new RuntimeException("Failed to create Stripe checkout session", e);
        }
    }

    private String createMockSubscription(User user, String tier) {
        SubscriptionTier subscriptionTier = SubscriptionTier.valueOf(tier.toUpperCase());
        user.setSubscriptionTier(subscriptionTier);
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);

        Payment payment = Payment.builder()
                .userId(user.getId())
                .stripeSessionId("mock_" + System.currentTimeMillis())
                .status("completed")
                .tier(subscriptionTier)
                .amount(BigDecimal.ZERO)
                .paymentMethod("demo")
                .cardLast4("0000")
                .createdAt(LocalDateTime.now())
                .completedAt(LocalDateTime.now())
                .build();
        paymentRepository.save(payment);

        return "http://localhost:4200/dashboard";
    }

    @Transactional
    public String handleWebhook(String payload, String sigHeader) {
        Event event;
        try {
            event = Webhook.constructEvent(payload, sigHeader, webhookSecret);
        } catch (SignatureVerificationException e) {
            throw new RuntimeException("Invalid webhook signature", e);
        }

        if ("checkout.session.completed".equals(event.getType())) {
            Session session = (Session) event.getDataObjectDeserializer()
                    .getObject()
                    .orElseThrow(() -> new RuntimeException("Failed to deserialize session"));

            Payment payment = paymentRepository.findByStripeSessionId(session.getId())
                    .orElseThrow(() -> new RuntimeException("Payment not found for session: " + session.getId()));

            payment.setStatus("completed");
            payment.setStripePaymentId(session.getPaymentIntent());
            payment.setAmount(BigDecimal.valueOf(session.getAmountTotal() / 100.0));
            paymentRepository.save(payment);

            Map<String, String> metadata = session.getMetadata();
            Long userId = Long.parseLong(metadata.get("userId"));
            String tier = metadata.get("tier");

            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            user.setSubscriptionTier(SubscriptionTier.valueOf(tier));
            user.setUpdatedAt(LocalDateTime.now());
            userRepository.save(user);
        }

        return "Webhook processed";
    }

    @Transactional
    public void cancelSubscription(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setSubscriptionTier(SubscriptionTier.FREE);
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);
    }

    public List<Payment> getPaymentHistory(Long userId) {
        return paymentRepository.findByUserId(userId);
    }
}
