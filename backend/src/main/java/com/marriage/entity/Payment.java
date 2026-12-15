package com.marriage.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "payments")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Payment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long userId;
    private String stripePaymentId;
    private String stripeSessionId;
    private BigDecimal amount;
    private String currency;
    private String status;

    @Enumerated(EnumType.STRING)
    private SubscriptionTier tier;

    private String paymentMethod;
    private String cardLast4;
    private LocalDateTime createdAt;
    private LocalDateTime completedAt;
}
