package com.marriage.controller;

import com.marriage.entity.User;
import com.marriage.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@Slf4j
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/search-users")
    public ResponseEntity<?> searchUsers(@AuthenticationPrincipal User currentUser,
                                          @RequestParam("q") String query) {
        log.info("User search: {} by user id: {}", query, currentUser.getId());
        List<User> users = userRepository.findByFullNameContainingIgnoreCase(query);
        List<Map<String, Object>> result = users.stream()
                .filter(u -> !u.getId().equals(currentUser.getId()))
                .map(u -> Map.<String, Object>of(
                        "id", u.getId(),
                        "fullName", u.getFullName(),
                        "email", u.getEmail()
                ))
                .toList();
        return ResponseEntity.ok(result);
    }
}
