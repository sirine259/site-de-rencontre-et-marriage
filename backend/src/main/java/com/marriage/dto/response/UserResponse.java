package com.marriage.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class UserResponse {
    private Long id;
    private String email;
    private String fullName;
    private String phone;
    private String countryCode;
    private String gender;
    private String role;
    private String maritalStatus;
    private String subscriptionTier;
    private boolean emailVerified;
    private boolean profileCompleted;
    private LocalDateTime createdAt;
}
