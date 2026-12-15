package com.marriage.dto.response;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserProfileResponse {

    private Long id;
    private Long userId;
    private String fullName;
    private String headline;
    private String bio;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate dateOfBirth;

    private String gender;
    private String maritalStatus;
    private String religion;
    private String caste;
    private String motherTongue;
    private String education;
    private String occupation;
    private String income;
    private String city;
    private String state;
    private String country;
    private String height;
    private String diet;
    private String smoke;
    private String drink;
    private String children;
    private List<String> photos;
    private int completionPercentage;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime createdAt;
}
