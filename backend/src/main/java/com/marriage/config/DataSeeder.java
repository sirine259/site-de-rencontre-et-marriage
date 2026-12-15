package com.marriage.config;

import com.marriage.entity.*;
import com.marriage.repository.*;
import com.marriage.service.InMemoryChatStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.*;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private UserProfileRepository userProfileRepository;
    @Autowired private MatchRepository matchRepository;
    @Autowired private InteractionRepository interactionRepository;
    @Autowired private InMemoryChatStore chatStore;

    @Override
    public void run(String... args) {
        User salma111 = createOrGet("salma111@gmail.com", "123456", "Salma", "FEMALE", "MA");
        User riri = createOrGet("riri@gmail.com", "123456", "Riri", "MALE", "MA");
        User salma = createOrGet("salma@gmail.com", "123456", "Salma", "FEMALE", "MA");
        User fatima = createOrGet("fatima@gmail.com", "123456", "Fatima", "FEMALE", "MA");
        User youssef = createOrGet("youssef@gmail.com", "123456", "Youssef", "MALE", "MA");
        User amina = createOrGet("amina@gmail.com", "123456", "Amina", "FEMALE", "MA");

        createProfile(salma111.getId(), "Salma", "FEMALE", "1995-03-15", "Marocaine, j'aime la lecture et le voyage.", "Ingenieure informatique", "Master", "Islam", "Casablanca", "Casablanca", "Maroc", "SINGLE", "Halal", "Non", "Non");
        createProfile(riri.getId(), "Riri", "MALE", "1992-07-20", "Homme serieux, cherche partenaire pour la vie.", "Architecte", "Licence", "Islam", "Rabat", "Rabat", "Maroc", "SINGLE", "Halal", "Non", "Non");
        createProfile(salma.getId(), "Salma", "FEMALE", "1998-11-10", "Douce et sincere, je cherche l'amour vrai.", "Medecin", "Doctorat", "Islam", "Marrakech", "Marrakech", "Maroc", "SINGLE", "Halal", "Non", "Non");
        createProfile(fatima.getId(), "Fatima", "FEMALE", "1994-05-22", "Femme active et independante.", "Avocate", "Licence", "Islam", "Fes", "Fes", "Maroc", "DIVORCED", "Halal", "Non", "Oui");
        createProfile(youssef.getId(), "Youssef", "MALE", "1990-01-30", "Entrepreneur, passionne de sport.", "Chef d'entreprise", "Master", "Islam", "Casablanca", "Casablanca", "Maroc", "SINGLE", "Halal", "Non", "Non");
        createProfile(amina.getId(), "Amina", "FEMALE", "1996-09-05", "Enseignante, j'aime les enfants.", "Professeure", "Licence", "Islam", "Tanger", "Tanger", "Maroc", "SINGLE", "Halal", "Non", "Non");

        createMatchAndInteractions(salma111.getId(), riri.getId());
        createMatchAndInteractions(salma.getId(), youssef.getId());

        createConversationWithMessages(salma111, riri, "Salma");
    }

    private User createOrGet(String email, String password, String name, String gender, String countryCode) {
        Optional<User> existing = userRepository.findByEmail(email);
        if (existing.isPresent()) return existing.get();
        User user = User.builder()
                .email(email)
                .password(passwordEncoder.encode(password))
                .fullName(name)
                .phone("+212 6" + (10000000 + new Random().nextInt(90000000)))
                .countryCode(countryCode)
                .gender(gender)
                .role(Role.USER)
                .subscriptionTier(SubscriptionTier.BASIC)
                .emailVerified(true)
                .createdAt(LocalDateTime.now().minusDays(new Random().nextInt(30)))
                .updatedAt(LocalDateTime.now())
                .build();
        return userRepository.save(user);
    }

    private void createProfile(Long userId, String fullName, String gender, String dob,
                               String bio, String occupation, String education, String religion,
                               String city, String state, String country, String maritalStatus,
                               String diet, String smoke, String drink) {
        if (userProfileRepository.findByUserId(userId).isPresent()) return;
        UserProfile profile = UserProfile.builder()
                .userId(userId)
                .fullName(fullName)
                .gender(gender)
                .dateOfBirth(Date.from(LocalDate.parse(dob).atStartOfDay(ZoneId.systemDefault()).toInstant()))
                .bio(bio)
                .occupation(occupation)
                .education(education)
                .religion(religion)
                .city(city)
                .state(state)
                .country(country)
                .maritalStatus(MaritalStatus.valueOf(maritalStatus))
                .diet(diet)
                .smoke(smoke)
                .drink(drink)
                .createdAt(LocalDateTime.now().minusDays(10))
                .updatedAt(LocalDateTime.now())
                .build();
        userProfileRepository.save(profile);
    }

    private void createMatchAndInteractions(Long userId1, Long userId2) {
        if (matchRepository.findByUserId1AndUserId2(userId1, userId2).isPresent()) return;

        interactionRepository.save(Interaction.builder()
                .fromUserId(userId1).toUserId(userId2).type("LIKE")
                .createdAt(LocalDateTime.now().minusDays(5)).build());
        interactionRepository.save(Interaction.builder()
                .fromUserId(userId2).toUserId(userId1).type("LIKE")
                .createdAt(LocalDateTime.now().minusDays(4)).build());

        matchRepository.save(Match.builder()
                .userId1(userId1).userId2(userId2)
                .status("accepted")
                .score(85.0)
                .createdAt(LocalDateTime.now().minusDays(4))
                .updatedAt(LocalDateTime.now().minusDays(4))
                .build());
    }

    private void createConversationWithMessages(User user1, User user2, String user1Name) {
        List<Long> ids = Arrays.asList(user1.getId(), user2.getId());
        if (chatStore.findExistingConversation(ids) != null) return;

        Conversation conv = chatStore.createConversation(ids);
        conv.getParticipantNames().put(user1.getId(), user1Name);
        conv.getParticipantNames().put(user2.getId(), user2.getFullName());
        conv.setPartnerName(user2.getFullName());

        chatStore.sendMessage(conv.getId(), user1.getId(), user1Name,
                "Salam! Comment tu vas?", "TEXT", null);
        chatStore.sendMessage(conv.getId(), user2.getId(), user2.getFullName(),
                "Salam alaikum, ca va bien merci! Et toi?", "TEXT", null);
        chatStore.sendMessage(conv.getId(), user1.getId(), user1Name,
                "Bien aussi, Alhamdulillah. Tu fais quoi dans la vie?", "TEXT", null);
        chatStore.sendMessage(conv.getId(), user2.getId(), user2.getFullName(),
                "Je suis architecte, et toi?", "TEXT", null);
        chatStore.sendMessage(conv.getId(), user1.getId(), user1Name,
                "Moi je suis ingenieure informatique. C'est un beau metier!", "TEXT", null);
    }
}
