package com.marriage.repository;

import com.marriage.entity.SubscriptionHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SubscriptionHistoryRepository extends JpaRepository<SubscriptionHistory, Long> {
    List<SubscriptionHistory> findByUserIdOrderByStartDateDesc(Long userId);
    Optional<SubscriptionHistory> findTopByUserIdAndStatusOrderByEndDateDesc(Long userId, String status);
}
