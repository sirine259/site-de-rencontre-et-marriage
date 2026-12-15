package com.marriage.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Date;

@Entity
@Table(name = "user_profiles")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private Long userId;

    private String fullName;
    private String headline;
    private String bio;
    private Date dateOfBirth;
    private String gender;

    @Enumerated(EnumType.STRING)
    private MaritalStatus maritalStatus;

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
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
