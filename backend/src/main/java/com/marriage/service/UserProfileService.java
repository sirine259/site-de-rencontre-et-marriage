package com.marriage.service;

import com.marriage.dto.request.UserProfileRequest;
import com.marriage.dto.request.UserSearchCriteria;
import com.marriage.dto.response.UserProfileResponse;
import com.marriage.entity.MaritalStatus;
import com.marriage.entity.Photo;
import com.marriage.entity.User;
import com.marriage.entity.UserPreference;
import com.marriage.entity.UserProfile;
import com.marriage.repository.PhotoRepository;
import com.marriage.repository.UserPreferenceRepository;
import com.marriage.repository.UserProfileRepository;
import com.marriage.repository.UserRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserProfileService {

    @Autowired
    private UserProfileRepository userProfileRepository;

    @Autowired
    private UserPreferenceRepository userPreferenceRepository;

    @Autowired
    private PhotoRepository photoRepository;

    @Autowired
    private UserRepository userRepository;

    public UserProfileResponse getProfile(Long userId) {
        UserProfile profile = userProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Profile not found"));
        return mapToUserProfileResponse(profile);
    }

    @Transactional
    public UserProfileResponse updateProfile(Long userId, UserProfileRequest request) {
        UserProfile profile = userProfileRepository.findByUserId(userId)
                .orElse(UserProfile.builder()
                        .userId(userId)
                        .createdAt(LocalDateTime.now())
                        .build());

        if (request.getFullName() != null) profile.setFullName(request.getFullName());
        if (request.getHeadline() != null) profile.setHeadline(request.getHeadline());
        if (request.getBio() != null) profile.setBio(request.getBio());
        if (request.getDateOfBirth() != null) {
            profile.setDateOfBirth(Date.from(request.getDateOfBirth().atStartOfDay(ZoneId.systemDefault()).toInstant()));
        }
        if (request.getGender() != null) profile.setGender(request.getGender());
        if (request.getMaritalStatus() != null) {
            profile.setMaritalStatus(MaritalStatus.valueOf(request.getMaritalStatus().toUpperCase()));
        }
        if (request.getReligion() != null) profile.setReligion(request.getReligion());
        if (request.getCaste() != null) profile.setCaste(request.getCaste());
        if (request.getMotherTongue() != null) profile.setMotherTongue(request.getMotherTongue());
        if (request.getEducation() != null) profile.setEducation(request.getEducation());
        if (request.getOccupation() != null) profile.setOccupation(request.getOccupation());
        if (request.getIncome() != null) profile.setIncome(request.getIncome());
        if (request.getCity() != null) profile.setCity(request.getCity());
        if (request.getState() != null) profile.setState(request.getState());
        if (request.getCountry() != null) profile.setCountry(request.getCountry());
        if (request.getHeight() != null) profile.setHeight(request.getHeight());
        if (request.getDiet() != null) profile.setDiet(request.getDiet());
        if (request.getSmoke() != null) profile.setSmoke(request.getSmoke());
        if (request.getDrink() != null) profile.setDrink(request.getDrink());
        if (request.getChildren() != null) profile.setChildren(request.getChildren());

        profile.setUpdatedAt(LocalDateTime.now());
        profile = userProfileRepository.save(profile);

        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);

        return mapToUserProfileResponse(profile);
    }

    public UserPreference getPreference(Long userId) {
        return userPreferenceRepository.findByUserId(userId)
                .orElse(new UserPreference());
    }

    @Transactional
    public UserPreference updatePreference(Long userId, UserPreference preference) {
        UserPreference existing = userPreferenceRepository.findByUserId(userId)
                .orElse(UserPreference.builder()
                        .userId(userId)
                        .build());

        existing.setUserId(userId);
        if (preference.getMinAge() != null) existing.setMinAge(preference.getMinAge());
        if (preference.getMaxAge() != null) existing.setMaxAge(preference.getMaxAge());
        if (preference.getMinHeight() != null) existing.setMinHeight(preference.getMinHeight());
        if (preference.getMaxHeight() != null) existing.setMaxHeight(preference.getMaxHeight());
        if (preference.getReligion() != null) existing.setReligion(preference.getReligion());
        if (preference.getCaste() != null) existing.setCaste(preference.getCaste());
        if (preference.getMotherTongue() != null) existing.setMotherTongue(preference.getMotherTongue());
        if (preference.getEducation() != null) existing.setEducation(preference.getEducation());
        if (preference.getOccupation() != null) existing.setOccupation(preference.getOccupation());
        if (preference.getIncome() != null) existing.setIncome(preference.getIncome());
        if (preference.getCity() != null) existing.setCity(preference.getCity());
        if (preference.getState() != null) existing.setState(preference.getState());
        if (preference.getCountry() != null) existing.setCountry(preference.getCountry());
        if (preference.getDiet() != null) existing.setDiet(preference.getDiet());
        if (preference.getSmoke() != null) existing.setSmoke(preference.getSmoke());
        if (preference.getDrink() != null) existing.setDrink(preference.getDrink());
        if (preference.getMaritalStatus() != null) existing.setMaritalStatus(preference.getMaritalStatus());

        return userPreferenceRepository.save(existing);
    }

    @Transactional
    public Photo uploadPhoto(Long userId, String url) {
        Photo photo = Photo.builder()
                .userId(userId)
                .url(url)
                .isPrimary(false)
                .createdAt(LocalDateTime.now())
                .build();

        List<Photo> existing = photoRepository.findByUserId(userId);
        if (existing.isEmpty()) {
            photo.setPrimary(true);
        }

        return photoRepository.save(photo);
    }

    @Transactional
    public void deletePhoto(Long photoId) {
        Photo photo = photoRepository.findById(photoId)
                .orElseThrow(() -> new RuntimeException("Photo not found"));
        photoRepository.delete(photo);
    }

    public Page<UserProfileResponse> searchProfiles(UserSearchCriteria criteria, Long currentUserId) {
        Pageable pageable = PageRequest.of(criteria.getPage(), criteria.getSize());

        Specification<UserProfile> specification = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (currentUserId != null) {
                predicates.add(cb.notEqual(root.get("userId"), currentUserId));
            }

            if (criteria.getReligion() != null && !criteria.getReligion().isEmpty()) {
                predicates.add(cb.equal(root.get("religion"), criteria.getReligion()));
            }
            if (criteria.getCaste() != null && !criteria.getCaste().isEmpty()) {
                predicates.add(cb.equal(root.get("caste"), criteria.getCaste()));
            }
            if (criteria.getCity() != null && !criteria.getCity().isEmpty()) {
                predicates.add(cb.equal(root.get("city"), criteria.getCity()));
            }
            if (criteria.getState() != null && !criteria.getState().isEmpty()) {
                predicates.add(cb.equal(root.get("state"), criteria.getState()));
            }
            if (criteria.getEducation() != null && !criteria.getEducation().isEmpty()) {
                predicates.add(cb.equal(root.get("education"), criteria.getEducation()));
            }
            if (criteria.getOccupation() != null && !criteria.getOccupation().isEmpty()) {
                predicates.add(cb.equal(root.get("occupation"), criteria.getOccupation()));
            }
            if (criteria.getIncome() != null && !criteria.getIncome().isEmpty()) {
                predicates.add(cb.equal(root.get("income"), criteria.getIncome()));
            }
            if (criteria.getMinAge() != null || criteria.getMaxAge() != null) {
                if (criteria.getMinAge() != null) {
                    LocalDate minDate = LocalDate.now().minusYears(criteria.getMinAge() != null ? criteria.getMinAge() : 18);
                    predicates.add(cb.lessThanOrEqualTo(root.get("dateOfBirth"),
                            Date.from(minDate.atStartOfDay(ZoneId.systemDefault()).toInstant())));
                }
                if (criteria.getMaxAge() != null) {
                    LocalDate maxDate = LocalDate.now().minusYears(criteria.getMaxAge() != null ? criteria.getMaxAge() : 100);
                    predicates.add(cb.greaterThanOrEqualTo(root.get("dateOfBirth"),
                            Date.from(maxDate.atStartOfDay(ZoneId.systemDefault()).toInstant())));
                }
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<UserProfile> profiles = userProfileRepository.findAll(specification, pageable);
        return profiles.map(this::mapToUserProfileResponse);
    }

    public int getProfileCompletion(Long userId) {
        UserProfile profile = userProfileRepository.findByUserId(userId).orElse(null);
        if (profile == null) return 0;

        int filled = 0;
        int total = 20;

        if (profile.getFullName() != null && !profile.getFullName().isEmpty()) filled++;
        if (profile.getHeadline() != null && !profile.getHeadline().isEmpty()) filled++;
        if (profile.getBio() != null && !profile.getBio().isEmpty()) filled++;
        if (profile.getDateOfBirth() != null) filled++;
        if (profile.getGender() != null && !profile.getGender().isEmpty()) filled++;
        if (profile.getMaritalStatus() != null) filled++;
        if (profile.getReligion() != null && !profile.getReligion().isEmpty()) filled++;
        if (profile.getCaste() != null && !profile.getCaste().isEmpty()) filled++;
        if (profile.getMotherTongue() != null && !profile.getMotherTongue().isEmpty()) filled++;
        if (profile.getEducation() != null && !profile.getEducation().isEmpty()) filled++;
        if (profile.getOccupation() != null && !profile.getOccupation().isEmpty()) filled++;
        if (profile.getIncome() != null && !profile.getIncome().isEmpty()) filled++;
        if (profile.getCity() != null && !profile.getCity().isEmpty()) filled++;
        if (profile.getState() != null && !profile.getState().isEmpty()) filled++;
        if (profile.getCountry() != null && !profile.getCountry().isEmpty()) filled++;
        if (profile.getHeight() != null && !profile.getHeight().isEmpty()) filled++;
        if (profile.getDiet() != null && !profile.getDiet().isEmpty()) filled++;
        if (profile.getSmoke() != null && !profile.getSmoke().isEmpty()) filled++;
        if (profile.getDrink() != null && !profile.getDrink().isEmpty()) filled++;
        if (profile.getChildren() != null && !profile.getChildren().isEmpty()) filled++;

        return (filled * 100) / total;
    }

    private UserProfileResponse mapToUserProfileResponse(UserProfile profile) {
        List<String> photos = photoRepository.findByUserId(profile.getUserId())
                .stream()
                .map(Photo::getUrl)
                .collect(Collectors.toList());

        int completion = getProfileCompletion(profile.getUserId());

        return UserProfileResponse.builder()
                .id(profile.getId())
                .userId(profile.getUserId())
                .fullName(profile.getFullName())
                .headline(profile.getHeadline())
                .bio(profile.getBio())
                .dateOfBirth(profile.getDateOfBirth() != null ?
                        profile.getDateOfBirth().toInstant().atZone(ZoneId.systemDefault()).toLocalDate() : null)
                .gender(profile.getGender())
                .maritalStatus(profile.getMaritalStatus() != null ? profile.getMaritalStatus().name() : null)
                .religion(profile.getReligion())
                .caste(profile.getCaste())
                .motherTongue(profile.getMotherTongue())
                .education(profile.getEducation())
                .occupation(profile.getOccupation())
                .income(profile.getIncome())
                .city(profile.getCity())
                .state(profile.getState())
                .country(profile.getCountry())
                .height(profile.getHeight())
                .diet(profile.getDiet())
                .smoke(profile.getSmoke())
                .drink(profile.getDrink())
                .children(profile.getChildren())
                .photos(photos)
                .completionPercentage(completion)
                .createdAt(profile.getCreatedAt())
                .build();
    }
}
