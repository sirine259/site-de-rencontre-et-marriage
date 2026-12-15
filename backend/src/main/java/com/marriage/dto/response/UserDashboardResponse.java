package com.marriage.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserDashboardResponse {
    private long totalMatches;
    private long unreadNotifications;
    private long totalConversations;
    private long likesReceived;
    private long profileViews;
    private String subscriptionTier;
    private List<ActivityItem> recentActivity;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ActivityItem {
        private String type;
        private String text;
        private String time;
        private String color;
    }
}
