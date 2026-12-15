package com.marriage.service;

import com.marriage.dto.response.CompatibilityResult;
import com.marriage.entity.UserPreference;
import com.marriage.entity.UserProfile;
import com.marriage.repository.MatchRepository;
import com.marriage.repository.UserPreferenceRepository;
import com.marriage.repository.UserProfileRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.Date;
import java.util.List;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

@Service
public class MatchmakingService {

    @Autowired
    private UserProfileRepository userProfileRepository;

    @Autowired
    private UserPreferenceRepository userPreferenceRepository;

    @Autowired
    private MatchRepository matchRepository;

    public CompatibilityResult calculateCompatibility(Long userId1, Long userId2) {
        UserProfile profile1 = userProfileRepository.findByUserId(userId1)
                .orElseThrow(() -> new RuntimeException("Profile not found: " + userId1));
        UserProfile profile2 = userProfileRepository.findByUserId(userId2)
                .orElseThrow(() -> new RuntimeException("Profile not found: " + userId2));

        List<String> strengths = new ArrayList<>();
        List<String> weaknesses = new ArrayList<>();
        double score = 0.0;
        int totalChecks = 0;

        totalChecks++;
        if (profile1.getReligion() != null && profile2.getReligion() != null &&
                profile1.getReligion().equalsIgnoreCase(profile2.getReligion())) {
            score += 20;
            strengths.add("Same religion");
        } else {
            weaknesses.add("Different religion");
        }

        totalChecks++;
        if (profile1.getCaste() != null && profile2.getCaste() != null &&
                profile1.getCaste().equalsIgnoreCase(profile2.getCaste())) {
            score += 15;
            strengths.add("Same caste");
        } else {
            weaknesses.add("Different caste");
        }

        totalChecks++;
        if (profile1.getCity() != null && profile2.getCity() != null &&
                profile1.getCity().equalsIgnoreCase(profile2.getCity())) {
            score += 10;
            strengths.add("Same city");
        } else {
            weaknesses.add("Different city");
        }

        totalChecks++;
        if (profile1.getEducation() != null && profile2.getEducation() != null &&
                profile1.getEducation().equalsIgnoreCase(profile2.getEducation())) {
            score += 10;
            strengths.add("Same education level");
        } else {
            weaknesses.add("Different education level");
        }

        totalChecks++;
        if (profile1.getDiet() != null && profile2.getDiet() != null &&
                profile1.getDiet().equalsIgnoreCase(profile2.getDiet())) {
            score += 5;
            strengths.add("Same dietary preference");
        } else {
            weaknesses.add("Different dietary preference");
        }

        totalChecks++;
        if (profile1.getSmoke() != null && profile2.getSmoke() != null &&
                profile1.getSmoke().equalsIgnoreCase(profile2.getSmoke())) {
            score += 5;
            strengths.add("Same smoking preference");
        } else {
            weaknesses.add("Different smoking preference");
        }

        totalChecks++;
        if (profile1.getDrink() != null && profile2.getDrink() != null &&
                profile1.getDrink().equalsIgnoreCase(profile2.getDrink())) {
            score += 5;
            strengths.add("Same drinking preference");
        } else {
            weaknesses.add("Different drinking preference");
        }

        if (profile1.getDateOfBirth() != null && profile2.getDateOfBirth() != null) {
            long age1 = getAge(profile1.getDateOfBirth());
            long age2 = getAge(profile2.getDateOfBirth());
            long ageDiff = Math.abs(age1 - age2);
            if (ageDiff <= 3) {
                score += 15;
                strengths.add("Close in age");
            } else if (ageDiff <= 7) {
                score += 10;
            } else {
                weaknesses.add("Significant age difference");
            }
            totalChecks++;
        }

        if (profile1.getOccupation() != null && profile2.getOccupation() != null &&
                profile1.getOccupation().equalsIgnoreCase(profile2.getOccupation())) {
            score += 5;
            strengths.add("Same occupation");
            totalChecks++;
        } else {
            weaknesses.add("Different occupation");
        }

        if (profile1.getMotherTongue() != null && profile2.getMotherTongue() != null &&
                profile1.getMotherTongue().equalsIgnoreCase(profile2.getMotherTongue())) {
            score += 10;
            strengths.add("Same mother tongue");
            totalChecks++;
        } else {
            weaknesses.add("Different mother tongue");
        }

        double normalizedScore = Math.min(100.0, (score / 100.0) * 100.0);

        String summary;
        if (normalizedScore >= 80) {
            summary = "Highly compatible match with strong alignment in key areas.";
        } else if (normalizedScore >= 60) {
            summary = "Good compatibility with some differences to consider.";
        } else if (normalizedScore >= 40) {
            summary = "Moderate compatibility, may require compromise in some areas.";
        } else {
            summary = "Low compatibility, significant differences in important areas.";
        }

        return CompatibilityResult.builder()
                .score(Math.round(normalizedScore * 10.0) / 10.0)
                .summary(summary)
                .strengths(strengths)
                .weaknesses(weaknesses)
                .build();
    }

    public List<CompatibilityResult> findPotentialMatches(Long userId) {
        UserPreference preference = userPreferenceRepository.findByUserId(userId)
                .orElse(new UserPreference());

        List<UserProfile> allProfiles = userProfileRepository.findAll();
        UserProfile currentProfile = userProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Profile not found"));

        return allProfiles.stream()
                .filter(p -> !p.getUserId().equals(userId))
                .filter(p -> matchesPreference(p, preference))
                .map(p -> {
                    CompatibilityResult result = calculateCompatibility(userId, p.getUserId());
                    return result;
                })
                .sorted(Comparator.comparingDouble(CompatibilityResult::getScore).reversed())
                .collect(Collectors.toList());
    }

    private boolean matchesPreference(UserProfile profile, UserPreference preference) {
        if (preference.getReligion() != null && profile.getReligion() != null &&
                !profile.getReligion().equalsIgnoreCase(preference.getReligion())) {
            return false;
        }
        if (preference.getCaste() != null && profile.getCaste() != null &&
                !profile.getCaste().equalsIgnoreCase(preference.getCaste())) {
            return false;
        }
        if (preference.getCity() != null && profile.getCity() != null &&
                !profile.getCity().equalsIgnoreCase(preference.getCity())) {
            return false;
        }
        if (preference.getState() != null && profile.getState() != null &&
                !profile.getState().equalsIgnoreCase(preference.getState())) {
            return false;
        }
        if (preference.getEducation() != null && profile.getEducation() != null &&
                !profile.getEducation().equalsIgnoreCase(preference.getEducation())) {
            return false;
        }
        if (preference.getOccupation() != null && profile.getOccupation() != null &&
                !profile.getOccupation().equalsIgnoreCase(preference.getOccupation())) {
            return false;
        }
        if (preference.getIncome() != null && profile.getIncome() != null &&
                !profile.getIncome().equalsIgnoreCase(preference.getIncome())) {
            return false;
        }
        if (preference.getDiet() != null && profile.getDiet() != null &&
                !profile.getDiet().equalsIgnoreCase(preference.getDiet())) {
            return false;
        }
        if (preference.getSmoke() != null && profile.getSmoke() != null &&
                !profile.getSmoke().equalsIgnoreCase(preference.getSmoke())) {
            return false;
        }
        if (preference.getDrink() != null && profile.getDrink() != null &&
                !profile.getDrink().equalsIgnoreCase(preference.getDrink())) {
            return false;
        }
        if (preference.getMaritalStatus() != null && profile.getMaritalStatus() != null &&
                !profile.getMaritalStatus().name().equalsIgnoreCase(preference.getMaritalStatus())) {
            return false;
        }

        if (preference.getMinAge() != null || preference.getMaxAge() != null) {
            if (profile.getDateOfBirth() != null) {
                long age = getAge(profile.getDateOfBirth());
                if (preference.getMinAge() != null && age < preference.getMinAge()) return false;
                if (preference.getMaxAge() != null && age > preference.getMaxAge()) return false;
            }
        }

        return true;
    }

    private long getAge(Date dateOfBirth) {
        LocalDate birthDate = dateOfBirth.toInstant().atZone(ZoneId.systemDefault()).toLocalDate();
        return java.time.temporal.ChronoUnit.YEARS.between(birthDate, LocalDate.now());
    }
}
