package com.marriage.controller;

import com.marriage.dto.request.SubscriptionRequest;
import com.marriage.entity.Payment;
import com.marriage.entity.User;
import com.marriage.service.StripeService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@Slf4j
public class PaymentController {

    @Autowired
    private StripeService stripeService;

    @PostMapping("/create-checkout-session")
    public ResponseEntity<Map<String, String>> createSession(@AuthenticationPrincipal User user, @RequestBody SubscriptionRequest req) {
        log.info("Create checkout session for user id: {} tier: {}", user.getId(), req.getTier());
        String url = stripeService.createCheckoutSession(user.getId(), req.getTier());
        return ResponseEntity.ok(Map.of("sessionUrl", url));
    }

    @GetMapping("/history")
    public ResponseEntity<List<Payment>> getPaymentHistory(@AuthenticationPrincipal User user) {
        log.info("Get payment history for user id: {}", user.getId());
        return ResponseEntity.ok(stripeService.getPaymentHistory(user.getId()));
    }
}
