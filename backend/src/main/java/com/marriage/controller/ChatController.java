package com.marriage.controller;

import com.marriage.dto.request.SendMessageRequest;
import com.marriage.entity.ChatMessage;
import com.marriage.entity.Conversation;
import com.marriage.entity.User;
import com.marriage.repository.UserRepository;
import com.marriage.service.ChatService;
import com.marriage.service.NotificationService;
import com.marriage.service.StorageService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chat")
@Slf4j
public class ChatController {

    @Autowired
    private ChatService chatService;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private StorageService storageService;

    @PostMapping("/conversations")
    public ResponseEntity<?> createConversation(
            @AuthenticationPrincipal User user,
            @RequestBody List<Long> participantIds) {
        log.info("=== CREATE CONVERSATION === user={}, participants={}", user != null ? user.getId() : "null", participantIds);
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Non authentifie"));
        }
        if (participantIds == null || participantIds.size() < 2) {
            return ResponseEntity.badRequest().body(Map.of("error", "Deux participants requis"));
        }
        try {
            boolean isNew = chatService.isNewConversation(participantIds);
            Conversation conv = chatService.createConversation(participantIds);
            log.info("Conversation created/existing: id={}, isNew={}", conv.getId(), isNew);

            if (isNew) {
                for (Long pid : participantIds) {
                    if (!pid.equals(user.getId())) {
                        userRepository.findById(pid).ifPresent(recipient -> {
                            Map<String, Object> notif = Map.of(
                                "type", "NEW_CONVERSATION",
                                "title", "Nouvelle conversation",
                                "message", user.getFullName() + " a demarre une conversation",
                                "conversationId", conv.getId()
                            );
                            messagingTemplate.convertAndSendToUser(
                                    recipient.getUsername(), "/queue/notifications", notif);
                            notificationService.createNotification(
                                    pid,
                                    "Nouvelle conversation",
                                    user.getFullName() + " a demarre une conversation",
                                    "NEW_CONVERSATION",
                                    conv.getId(),
                                    "CONVERSATION"
                            );
                        });
                    }
                }
            }
            return ResponseEntity.ok(conv);
        } catch (Exception e) {
            log.error("Create conversation FAILED: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body(Map.of("error", "Erreur: " + e.getMessage()));
        }
    }

    @GetMapping("/conversations")
    public ResponseEntity<?> getUserConversations(@AuthenticationPrincipal User user) {
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Non authentifie"));
        }
        log.info("Get conversations for user id: {}", user.getId());
        List<Conversation> convs = chatService.getUserConversations(user.getId());
        for (Conversation conv : convs) {
            long unread = chatService.getUnreadCount(conv.getId(), user.getId());
            conv.setUnreadCount(unread);
        }
        return ResponseEntity.ok(convs);
    }

    @GetMapping("/conversations/{id}/messages")
    public ResponseEntity<?> getMessages(@AuthenticationPrincipal User user, @PathVariable String id) {
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Non authentifie"));
        }
        log.info("Get messages for conversation id: {}", id);
        return ResponseEntity.ok(chatService.getMessages(id));
    }

    @PostMapping("/conversations/{id}/messages")
    public ResponseEntity<?> sendMessage(
            @AuthenticationPrincipal User user,
            @PathVariable String id,
            @Valid @RequestBody SendMessageRequest request) {
        log.info("=== SEND MESSAGE === convId={}, userId={}, content={}", id, user != null ? user.getId() : "null", request.getContent());

        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Non authentifie"));
        }

        try {
            ChatMessage msg = chatService.sendMessage(id, user.getId(), request.getContent().trim());
            log.info("Message saved: msgId={}", msg.getId());

            Conversation conv = chatService.getConversationById(id);
            if (conv != null) {
                for (Long pid : conv.getParticipantIds()) {
                    if (!pid.equals(user.getId())) {
                        userRepository.findById(pid).ifPresent(recipient -> {
                            log.info("Sending WebSocket message to: {}", recipient.getUsername());
                            messagingTemplate.convertAndSendToUser(
                                    recipient.getUsername(), "/queue/messages", msg);
                        });
                    }
                }
            }
            return ResponseEntity.ok(msg);
        } catch (Exception e) {
            log.error("Send message FAILED: convId={}, userId={}, error={}", id, user.getId(), e.getMessage(), e);
            return ResponseEntity.badRequest().body(Map.of("error", "Erreur: " + e.getMessage()));
        }
    }

    @PostMapping("/conversations/{id}/images")
    public ResponseEntity<?> sendImage(
            @AuthenticationPrincipal User user,
            @PathVariable String id,
            @RequestParam("file") MultipartFile file) {
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Non authentifie"));
        }
        try {
            String mediaUrl = storageService.upload(file, "img");

            ChatMessage msg = chatService.sendImage(id, user.getId(), mediaUrl);

            Conversation conv = chatService.getConversationById(id);
            if (conv != null) {
                for (Long pid : conv.getParticipantIds()) {
                    if (!pid.equals(user.getId())) {
                        userRepository.findById(pid).ifPresent(recipient -> {
                            messagingTemplate.convertAndSendToUser(
                                    recipient.getUsername(), "/queue/messages", msg);
                        });
                    }
                }
            }
            return ResponseEntity.ok(msg);
        } catch (Exception e) {
            log.error("Image upload FAILED: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body(Map.of("error", "Erreur upload: " + e.getMessage()));
        }
    }

    @PostMapping("/conversations/{id}/audio")
    public ResponseEntity<?> sendAudio(
            @AuthenticationPrincipal User user,
            @PathVariable String id,
            @RequestParam("file") MultipartFile file) {
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Non authentifie"));
        }
        try {
            String mediaUrl = storageService.uploadAudio(file, "audio");

            ChatMessage msg = chatService.sendAudio(id, user.getId(), mediaUrl);

            Conversation conv = chatService.getConversationById(id);
            if (conv != null) {
                for (Long pid : conv.getParticipantIds()) {
                    if (!pid.equals(user.getId())) {
                        userRepository.findById(pid).ifPresent(recipient -> {
                            messagingTemplate.convertAndSendToUser(
                                    recipient.getUsername(), "/queue/messages", msg);
                        });
                    }
                }
            }
            return ResponseEntity.ok(msg);
        } catch (Exception e) {
            log.error("Audio upload FAILED: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body(Map.of("error", "Erreur upload audio: " + e.getMessage()));
        }
    }

    @PutMapping("/conversations/{id}/read")
    public ResponseEntity<?> markAsRead(
            @AuthenticationPrincipal User user,
            @PathVariable String id) {
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Non authentifie"));
        }
        log.info("Mark conversation {} as read for user {}", id, user.getId());
        chatService.markAsRead(id, user.getId());
        return ResponseEntity.ok(Map.of("success", true));
    }
}
