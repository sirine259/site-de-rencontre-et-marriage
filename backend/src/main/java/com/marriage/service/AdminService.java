package com.marriage.service;

import com.marriage.dto.response.AdminStatsResponse;
import com.marriage.dto.response.AdminUserResponse;
import com.marriage.entity.Payment;
import com.marriage.entity.Role;
import com.marriage.entity.SubscriptionTier;
import com.marriage.entity.User;
import com.marriage.repository.PaymentRepository;
import com.marriage.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AdminService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private InMemoryChatStore chatStore;

    public List<AdminUserResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::mapToAdminUserResponse)
                .collect(Collectors.toList());
    }

    public AdminUserResponse getUserDetails(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return mapToAdminUserResponse(user);
    }

    @Transactional
    public void updateUserRole(Long userId, String role) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setRole(Role.valueOf(role.toUpperCase()));
        userRepository.save(user);
    }

    @Transactional
    public void toggleUserLock(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setAccountNonLocked(!user.isAccountNonLocked());
        userRepository.save(user);
    }

    public AdminStatsResponse getDashboardStats() {
        List<User> allUsers = userRepository.findAll();
        long totalUsers = allUsers.size();
        long maleUsers = allUsers.stream().filter(u -> "MALE".equalsIgnoreCase(u.getGender())).count();
        long femaleUsers = allUsers.stream().filter(u -> "FEMALE".equalsIgnoreCase(u.getGender())).count();

        long payingUsers = allUsers.stream()
                .filter(u -> u.getSubscriptionTier() != SubscriptionTier.FREE)
                .count();

        List<Payment> completedPayments = paymentRepository.findByStatus("completed");
        BigDecimal totalRevenue = completedPayments.stream()
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long newUsersToday = allUsers.stream()
                .filter(u -> u.getCreatedAt() != null && u.getCreatedAt().toLocalDate().equals(LocalDate.now()))
                .count();

        long totalConversations = chatStore.getTotalConversations();
        long totalMessages = chatStore.getTotalMessages();

        Map<String, Long> usersByCountry = new HashMap<>();
        allUsers.stream()
                .filter(u -> u.getCountryCode() != null)
                .collect(Collectors.groupingBy(User::getCountryCode, Collectors.counting()))
                .forEach((country, count) -> {
                    String countryName = getCountryName(country);
                    usersByCountry.merge(countryName, count, Long::sum);
                });

        Map<String, Long> usersByTier = new HashMap<>();
        allUsers.stream()
                .collect(Collectors.groupingBy(u -> u.getSubscriptionTier().name(), Collectors.counting()))
                .forEach(usersByTier::put);

        return AdminStatsResponse.builder()
                .totalUsers(totalUsers)
                .totalMatches(0)
                .totalRevenue(totalRevenue)
                .activeSubscriptions(payingUsers)
                .newUsersToday(newUsersToday)
                .totalConversations(totalConversations)
                .totalMessages(totalMessages)
                .maleUsers(maleUsers)
                .femaleUsers(femaleUsers)
                .usersByCountry(usersByCountry)
                .usersBySubscriptionTier(usersByTier)
                .build();
    }

    private AdminUserResponse mapToAdminUserResponse(User user) {
        AdminUserResponse response = new AdminUserResponse();
        response.setId(user.getId());
        response.setEmail(user.getEmail());
        response.setFullName(user.getFullName());
        response.setPhone(user.getPhone());
        response.setCountryCode(user.getCountryCode());
        response.setGender(user.getGender());
        response.setRole(user.getRole().name());
        response.setSubscriptionTier(user.getSubscriptionTier().name());
        response.setEmailVerified(user.isEmailVerified());
        response.setAccountNonLocked(user.isAccountNonLocked());
        response.setCreatedAt(user.getCreatedAt());
        response.setLastLoginAt(user.getLastLoginAt());
        return response;
    }

    private String getCountryName(String code) {
        Map<String, String> countries = new HashMap<>();
        countries.put("AF", "Afghanistan"); countries.put("AL", "Albania"); countries.put("DZ", "Algeria");
        countries.put("AD", "Andorra"); countries.put("AO", "Angola"); countries.put("AR", "Argentina");
        countries.put("AM", "Armenia"); countries.put("AU", "Australia"); countries.put("AT", "Austria");
        countries.put("BE", "Belgium"); countries.put("BJ", "Benin"); countries.put("BR", "Brazil");
        countries.put("BG", "Bulgaria"); countries.put("CA", "Canada"); countries.put("TD", "Chad");
        countries.put("CL", "Chile"); countries.put("CN", "China"); countries.put("CO", "Colombia");
        countries.put("HR", "Croatia"); countries.put("CU", "Cuba"); countries.put("CY", "Cyprus");
        countries.put("CZ", "Czech Republic"); countries.put("DK", "Denmark"); countries.put("EG", "Egypt");
        countries.put("EE", "Estonia"); countries.put("FI", "Finland"); countries.put("FR", "France");
        countries.put("DE", "Germany"); countries.put("GH", "Ghana"); countries.put("GR", "Greece");
        countries.put("HT", "Haiti"); countries.put("HU", "Hungary"); countries.put("IS", "Iceland");
        countries.put("IN", "India"); countries.put("ID", "Indonesia"); countries.put("IR", "Iran");
        countries.put("IQ", "Iraq"); countries.put("IE", "Ireland"); countries.put("IL", "Israel");
        countries.put("IT", "Italy"); countries.put("JP", "Japan"); countries.put("KE", "Kenya");
        countries.put("KW", "Kuwait"); countries.put("LV", "Latvia"); countries.put("LB", "Lebanon");
        countries.put("LY", "Libya"); countries.put("LT", "Lithuania"); countries.put("LU", "Luxembourg");
        countries.put("MG", "Madagascar"); countries.put("MY", "Malaysia"); countries.put("ML", "Mali");
        countries.put("MT", "Malta"); countries.put("MR", "Mauritania"); countries.put("MX", "Mexico");
        countries.put("MA", "Morocco"); countries.put("MZ", "Mozambique"); countries.put("NP", "Nepal");
        countries.put("NL", "Netherlands"); countries.put("NG", "Nigeria"); countries.put("NO", "Norway");
        countries.put("OM", "Oman"); countries.put("PK", "Pakistan"); countries.put("PE", "Peru");
        countries.put("PH", "Philippines"); countries.put("PL", "Poland"); countries.put("PT", "Portugal");
        countries.put("QA", "Qatar"); countries.put("RO", "Romania"); countries.put("RU", "Russia");
        countries.put("RW", "Rwanda"); countries.put("SA", "Saudi Arabia"); countries.put("SN", "Senegal");
        countries.put("RS", "Serbia"); countries.put("SG", "Singapore"); countries.put("SK", "Slovakia");
        countries.put("SI", "Slovenia"); countries.put("ZA", "South Africa"); countries.put("KR", "South Korea");
        countries.put("ES", "Spain"); countries.put("SD", "Sudan"); countries.put("SE", "Sweden");
        countries.put("CH", "Switzerland"); countries.put("SY", "Syria"); countries.put("TW", "Taiwan");
        countries.put("TZ", "Tanzania"); countries.put("TH", "Thailand"); countries.put("TN", "Tunisia");
        countries.put("TR", "Turkey"); countries.put("UG", "Uganda"); countries.put("UA", "Ukraine");
        countries.put("AE", "United Arab Emirates"); countries.put("GB", "United Kingdom");
        countries.put("US", "United States"); countries.put("UY", "Uruguay"); countries.put("UZ", "Uzbekistan");
        countries.put("VE", "Venezuela"); countries.put("VN", "Vietnam"); countries.put("YE", "Yemen");
        countries.put("ZM", "Zambia"); countries.put("ZW", "Zimbabwe");
        return countries.getOrDefault(code, code);
    }
}