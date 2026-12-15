package com.marriage.controller;

import com.marriage.service.StripeService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Slf4j
public class StripeWebhookController {

    @Autowired
    private StripeService stripeService;

    @PostMapping("/api/payments/webhook")
    public ResponseEntity<String> handleWebhook(@RequestBody String payload,
                                                 @RequestHeader("Stripe-Signature") String sigHeader) {
        log.info("Stripe webhook received");
        String result = stripeService.handleWebhook(payload, sigHeader);
        return ResponseEntity.ok(result);
    }
}
