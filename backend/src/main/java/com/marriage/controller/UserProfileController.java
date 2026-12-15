package com.marriage.controller;

import com.marriage.dto.request.UserProfileRequest;
import com.marriage.dto.request.UserSearchCriteria;
import com.marriage.dto.response.UserProfileResponse;
import com.marriage.entity.User;
import com.marriage.entity.UserPreference;
import com.marriage.service.UserProfileService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
@Slf4j
public class UserProfileController {

    @Autowired
    private UserProfileService userProfileService;

    @GetMapping("/profile")
    public ResponseEntity<UserProfileResponse> getProfile(@AuthenticationPrincipal User currentUser) {
        log.info("Get profile for user id: {}", currentUser.getId());
        return ResponseEntity.ok(userProfileService.getProfile(currentUser.getId()));
    }

    @PutMapping("/profile")
    public ResponseEntity<UserProfileResponse> updateProfile(@AuthenticationPrincipal User user, @RequestBody UserProfileRequest req) {
        log.info("Update profile for user id: {}", user.getId());
        return ResponseEntity.ok(userProfileService.updateProfile(user.getId(), req));
    }

    @GetMapping("/preferences")
    public ResponseEntity<UserPreference> getPreferences(@AuthenticationPrincipal User user) {
        log.info("Get preferences for user id: {}", user.getId());
        return ResponseEntity.ok(userProfileService.getPreference(user.getId()));
    }

    @PutMapping("/preferences")
    public ResponseEntity<UserPreference> updatePreferences(@AuthenticationPrincipal User user, @RequestBody UserPreference prefs) {
        log.info("Update preferences for user id: {}", user.getId());
        return ResponseEntity.ok(userProfileService.updatePreference(user.getId(), prefs));
    }

    @PostMapping("/photos")
    public ResponseEntity<?> uploadPhoto(@AuthenticationPrincipal User user, @RequestParam String url) {
        log.info("Upload photo for user id: {}", user.getId());
        return ResponseEntity.ok(userProfileService.uploadPhoto(user.getId(), url));
    }

    @DeleteMapping("/photos/{id}")
    public ResponseEntity<?> deletePhoto(@PathVariable Long id) {
        log.info("Delete photo id: {}", id);
        userProfileService.deletePhoto(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/search")
    public ResponseEntity<Page<UserProfileResponse>> searchProfiles(UserSearchCriteria criteria, @AuthenticationPrincipal User currentUser) {
        log.info("Search profiles with criteria");
        Long currentUserId = currentUser != null ? currentUser.getId() : null;
        return ResponseEntity.ok(userProfileService.searchProfiles(criteria, currentUserId));
    }

    @GetMapping("/profiles/{id}")
    public ResponseEntity<UserProfileResponse> getProfileById(@PathVariable Long id) {
        log.info("Get profile by id: {}", id);
        return ResponseEntity.ok(userProfileService.getProfile(id));
    }
}
