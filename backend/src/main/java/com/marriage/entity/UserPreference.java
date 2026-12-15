package com.marriage.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "user_preferences")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserPreference {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private Long userId;

    private Integer minAge;
    private Integer maxAge;
    private String minHeight;
    private String maxHeight;
    private String religion;
    private String caste;
    private String motherTongue;
    private String education;
    private String occupation;
    private String income;
    private String city;
    private String state;
    private String country;
    private String diet;
    private String smoke;
    private String drink;
    private String maritalStatus;
}
