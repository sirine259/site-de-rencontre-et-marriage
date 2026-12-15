package com.marriage.controller;

import com.marriage.dto.request.LoginRequest;
import com.marriage.dto.request.RegisterRequest;
import com.marriage.dto.response.AuthResponse;
import com.marriage.service.AuthService;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@Slf4j
public class AuthController {

    private static final String ADMIN_USERNAME = "admin";
    private static final String ADMIN_PASSWORD = "admin123";

    @Autowired
    private AuthService authService;

    @GetMapping("/admin-check")
    public ResponseEntity<Boolean> checkAdminConfigured() {
        return ResponseEntity.ok(true);
    }

    @PostMapping("/admin-login")
    public ResponseEntity<AuthResponse> adminLogin(@RequestBody LoginRequest request) {
        log.info("Admin login attempt: {}", request.getEmail());
        if (ADMIN_USERNAME.equals(request.getEmail()) && ADMIN_PASSWORD.equals(request.getPassword())) {
            AuthResponse response = authService.generateAdminAuthResponse();
            return ResponseEntity.ok(response);
        }
        return ResponseEntity.status(401).build();
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody @Valid RegisterRequest request) {
        log.info("Register request for email: {}", request.getEmail());
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody @Valid LoginRequest request) {
        log.info("Login request for email: {}", request.getEmail());
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refreshToken(@RequestHeader("Authorization") String token) {
        log.info("Token refresh request");
        return ResponseEntity.ok(authService.refreshToken(token));
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(@RequestHeader("Authorization") String authHeader) {
        log.info("Get current user request");
        try {
            return ResponseEntity.ok(authService.getCurrentUser(authHeader));
        } catch (Exception e) {
            return ResponseEntity.status(401).body(java.util.Map.of("error", "Invalid token"));
        }
    }
}
