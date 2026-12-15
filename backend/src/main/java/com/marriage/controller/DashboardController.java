package com.marriage.controller;

import com.marriage.dto.response.UserDashboardResponse;
import com.marriage.entity.Match;
import com.marriage.entity.Notification;
import com.marriage.repository.*;
import com.marriage.security.JwtService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Duration;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/dashboard")
@Slf4j
public class DashboardController {

    @Autowired private JwtService jwtService;
    @Autowired private UserRepository userRepository;
    @Autowired private MatchRepository matchRepository;
    @Autowired private NotificationRepository notificationRepository;
    @Autowired private ConversationRepository conversationRepository;
    @Autowired private InteractionRepository interactionRepository;

    @GetMapping("/stats")
    public ResponseEntity<UserDashboardResponse> getUserDashboard(HttpServletRequest request) {
        Long userId = extractUserId(request);
        if (userId == null) return ResponseEntity.status(401).build();

        var user = userRepository.findById(userId).orElse(null);
        if (user == null) return ResponseEntity.status(404).build();

        List<Match> allMatches = matchRepository.findByUserId1OrUserId2(userId, userId);
        long totalMatches = allMatches.stream()
                .filter(m -> "accepted".equals(m.getStatus()))
                .count();

        long unreadNotifications = notificationRepository.countByUserIdAndReadFalse(userId);
        long totalConversations = conversationRepository.countByParticipantId(userId);
        long likesReceived = interactionRepository.countByToUserIdAndType(userId, "LIKE");

        List<Notification> recentNotifs = notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<UserDashboardResponse.ActivityItem> recentActivity = new ArrayList<>();
        for (Notification notif : recentNotifs.subList(0, Math.min(5, recentNotifs.size()))) {
            String color = switch (notif.getType()) {
                case "MATCH" -> "text-rose-500";
                case "MESSAGE" -> "text-blue-500";
                case "LIKE" -> "text-pink-500";
                case "PROFILE_VIEW" -> "text-emerald-500";
                default -> "text-gray-500";
            };
            recentActivity.add(UserDashboardResponse.ActivityItem.builder()
                    .type(notif.getType())
                    .text(notif.getTitle() + " - " + notif.getMessage())
                    .time(formatTimeAgo(notif.getCreatedAt()))
                    .color(color)
                    .build());
        }

        return ResponseEntity.ok(UserDashboardResponse.builder()
                .totalMatches(totalMatches)
                .unreadNotifications(unreadNotifications)
                .totalConversations(totalConversations)
                .likesReceived(likesReceived)
                .profileViews(0)
                .subscriptionTier(user.getSubscriptionTier().name())
                .recentActivity(recentActivity)
                .build());
    }

    private Long extractUserId(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) return null;
        try {
            String token = authHeader.substring(7);
            String email = jwtService.extractUsername(token);
            var user = userRepository.findByEmail(email);
            return user.map(u -> u.getId()).orElse(null);
        } catch (Exception e) {
            return null;
        }
    }

    private String formatTimeAgo(LocalDateTime dateTime) {
        if (dateTime == null) return "";
        Duration duration = Duration.between(dateTime, LocalDateTime.now());
        long minutes = duration.toMinutes();
        if (minutes < 1) return "A l'instant";
        if (minutes < 60) return "Il y a " + minutes + " min";
        long hours = duration.toHours();
        if (hours < 24) return "Il y a " + hours + "h";
        long days = duration.toDays();
        if (days < 7) return "Il y a " + days + " jour" + (days > 1 ? "s" : "");
        return dateTime.toLocalDate().toString();
    }
}
