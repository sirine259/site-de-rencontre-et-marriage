package com.marriage.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.util.Map;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class AdminStatsResponse {
    private long totalUsers;
    private long totalMatches;
    private BigDecimal totalRevenue;
    private long activeSubscriptions;
    private long newUsersToday;
    private long totalConversations;
    private long totalMessages;
    private long maleUsers;
    private long femaleUsers;
    private Map<String, Long> usersByCountry;
    private Map<String, Long> usersBySubscriptionTier;
}
