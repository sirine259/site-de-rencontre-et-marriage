package com.marriage.controller;

import com.marriage.dto.request.InteractionRequest;
import com.marriage.dto.response.CompatibilityResult;
import com.marriage.dto.response.MatchResponse;
import com.marriage.entity.User;
import com.marriage.service.MatchService;
import com.marriage.service.MatchmakingService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/matches")
@Slf4j
public class MatchController {

    @Autowired
    private MatchService matchService;

    @Autowired
    private MatchmakingService matchmakingService;

    @GetMapping
    public ResponseEntity<List<MatchResponse>> getMatches(@AuthenticationPrincipal User user) {
        log.info("Get matches for user id: {}", user.getId());
        return ResponseEntity.ok(matchService.getMatches(user.getId()));
    }

    @GetMapping("/recommendations")
    public ResponseEntity<?> getRecommendations(@AuthenticationPrincipal User user,
                                                @RequestParam(defaultValue = "0") int page,
                                                @RequestParam(defaultValue = "20") int size) {
        log.info("Get recommendations for user id: {}", user.getId());
        return ResponseEntity.ok(matchService.getRecommendedProfiles(user.getId(), page, size));
    }

    @PostMapping("/swipe")
    public ResponseEntity<?> swipe(@AuthenticationPrincipal User user, @RequestBody InteractionRequest req) {
        log.info("Swipe by user id: {} on user id: {} type: {}", user.getId(), req.getToUserId(), req.getType());
        return ResponseEntity.ok(matchService.swipe(req, user.getId()));
    }

    @PostMapping("/{id}/respond")
    public ResponseEntity<?> respondToMatch(@AuthenticationPrincipal User user,
                                            @PathVariable Long id,
                                            @RequestParam String action) {
        log.info("Respond to match id: {} action: {} by user: {}", id, action, user.getId());
        MatchResponse response = matchService.respondToMatch(id, action);
        if (response == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Match not found"));
        }
        if (!response.getMatchedUserId().equals(user.getId()) &&
            !matchService.isParticipant(id, user.getId())) {
            return ResponseEntity.status(403).body(Map.of("error", "Non autorise"));
        }
        return ResponseEntity.ok(response);
    }

    @GetMapping("/compatibility/{userId}")
    public ResponseEntity<CompatibilityResult> getCompatibility(@AuthenticationPrincipal User user, @PathVariable Long userId) {
        log.info("Get compatibility between user id: {} and user id: {}", user.getId(), userId);
        return ResponseEntity.ok(matchmakingService.calculateCompatibility(user.getId(), userId));
    }
}
