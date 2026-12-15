package com.marriage.repository;

import com.marriage.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByUserId(Long userId);
    Optional<Payment> findByStripeSessionId(String sessionId);
    List<Payment> findByStatus(String status);
}
