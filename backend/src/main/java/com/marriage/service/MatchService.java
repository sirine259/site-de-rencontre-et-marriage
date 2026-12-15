package com.marriage.service;

import com.marriage.dto.request.InteractionRequest;
import com.marriage.dto.response.CompatibilityResult;
import com.marriage.dto.response.MatchResponse;
import com.marriage.entity.Interaction;
import com.marriage.entity.Match;
import com.marriage.entity.UserProfile;
import com.marriage.repository.InteractionRepository;
import com.marriage.repository.MatchRepository;
import com.marriage.repository.UserProfileRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class MatchService {

    @Autowired
    private MatchRepository matchRepository;

    @Autowired
    private InteractionRepository interactionRepository;

    @Autowired
    private UserProfileRepository userProfileRepository;

    public List<MatchResponse> getMatches(Long userId) {
        List<Match> matches = matchRepository.findByUserId1OrUserId2(userId, userId);
        return matches.stream()
                .map(match -> mapToMatchResponse(match, userId))
                .collect(Collectors.toList());
    }

    public Page<UserProfile> getRecommendedProfiles(Long userId, int page, int size) {
        List<Interaction> sentInteractions = interactionRepository.findByFromUserId(userId);
        List<Long> excludedIds = sentInteractions.stream()
                .map(Interaction::getToUserId)
                .collect(Collectors.toList());
        excludedIds.add(userId);

        return userProfileRepository.findAll((root, query, cb) ->
                cb.not(root.get("userId").in(excludedIds)), PageRequest.of(page, size));
    }

    @Transactional
    public MatchResponse swipe(InteractionRequest request, Long fromUserId) {
        Interaction interaction = Interaction.builder()
                .fromUserId(fromUserId)
                .toUserId(request.getToUserId())
                .type(request.getType())
                .createdAt(LocalDateTime.now())
                .build();
        interactionRepository.save(interaction);

        if ("LIKE".equals(request.getType())) {
            Optional<Interaction> reverseInteraction = interactionRepository
                    .findByFromUserIdAndToUserId(request.getToUserId(), fromUserId);

            if (reverseInteraction.isPresent() && "LIKE".equals(reverseInteraction.get().getType())) {
                Match match = Match.builder()
                        .userId1(fromUserId)
                        .userId2(request.getToUserId())
                        .status("pending")
                        .createdAt(LocalDateTime.now())
                        .updatedAt(LocalDateTime.now())
                        .build();
                match = matchRepository.save(match);
                return mapToMatchResponse(match, fromUserId);
            }
        }

        return null;
    }

    @Transactional
    public MatchResponse respondToMatch(Long matchId, String action) {
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new RuntimeException("Match not found"));
        match.setStatus(action);
        match.setUpdatedAt(LocalDateTime.now());
        match = matchRepository.save(match);
        return mapToMatchResponse(match, match.getUserId1());
    }

    public List<MatchResponse> getDailyMatches(Long userId) {
        LocalDateTime startOfDay = LocalDateTime.of(LocalDate.now(), LocalTime.MIDNIGHT);
        List<Match> matches = matchRepository.findByUserId1OrUserId2(userId, userId);
        return matches.stream()
                .filter(m -> m.getCreatedAt() != null && m.getCreatedAt().isAfter(startOfDay))
                .map(match -> mapToMatchResponse(match, userId))
                .collect(Collectors.toList());
    }

    private MatchResponse mapToMatchResponse(Match match, Long currentUserId) {
        Long matchedUserId = match.getUserId1().equals(currentUserId) ? match.getUserId2() : match.getUserId1();

        CompatibilityResult compatibilityResult = null;
        if (match.getCompatibilityResult() != null) {
            try {
                com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
                compatibilityResult = mapper.readValue(match.getCompatibilityResult(), CompatibilityResult.class);
            } catch (Exception e) {
            }
        }

        return MatchResponse.builder()
                .id(match.getId())
                .matchedUserId(matchedUserId)
                .score(match.getScore())
                .status(match.getStatus())
                .createdAt(match.getCreatedAt())
                .compatibilityResult(compatibilityResult)
                .build();
    }

    public boolean isParticipant(Long matchId, Long userId) {
        return matchRepository.findById(matchId)
                .map(m -> m.getUserId1().equals(userId) || m.getUserId2().equals(userId))
                .orElse(false);
    }
}
