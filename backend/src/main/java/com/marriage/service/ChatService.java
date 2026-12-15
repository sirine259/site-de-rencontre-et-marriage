package com.marriage.service;

import com.marriage.entity.ChatMessage;
import com.marriage.entity.Conversation;
import com.marriage.entity.User;
import com.marriage.repository.ConversationRepository;
import com.marriage.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ChatService {

    @Autowired
    private InMemoryChatStore chatStore;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ConversationRepository conversationRepository;

    @Transactional
    public Conversation createConversation(List<Long> participantIds) {
        Conversation existing = chatStore.findExistingConversation(participantIds);
        if (existing != null) {
            existing.getParticipantIds().size();
            existing.getParticipantNames().size();
            return existing;
        }
        Conversation conv = chatStore.createConversation(participantIds);
        for (Long pid : participantIds) {
            userRepository.findById(pid).ifPresent(u -> {
                conv.getParticipantNames().put(pid, u.getFullName());
            });
        }
        return conversationRepository.save(conv);
    }

    @Transactional(readOnly = true)
    public boolean isNewConversation(List<Long> participantIds) {
        return chatStore.findExistingConversation(participantIds) == null;
    }

    @Transactional
    public ChatMessage sendMessage(String conversationId, Long senderId, String content) {
        String name = userRepository.findById(senderId).map(User::getFullName).orElse("Utilisateur");
        ChatMessage msg = chatStore.sendMessage(conversationId, senderId, name, content, "TEXT", null);
        return msg;
    }

    @Transactional
    public ChatMessage sendImage(String conversationId, Long senderId, String mediaUrl) {
        String name = userRepository.findById(senderId).map(User::getFullName).orElse(null);
        ChatMessage msg = chatStore.sendMessage(conversationId, senderId, name, "", "IMAGE", mediaUrl);
        return msg;
    }

    @Transactional
    public ChatMessage sendAudio(String conversationId, Long senderId, String mediaUrl) {
        String name = userRepository.findById(senderId).map(User::getFullName).orElse(null);
        ChatMessage msg = chatStore.sendMessage(conversationId, senderId, name, "", "AUDIO", mediaUrl);
        return msg;
    }

    @Transactional(readOnly = true)
    public List<ChatMessage> getMessages(String conversationId) {
        return chatStore.getMessages(conversationId);
    }

    @Transactional(readOnly = true)
    public List<Conversation> getUserConversations(Long userId) {
        List<Conversation> convs = chatStore.getUserConversations(userId);
        for (Conversation conv : convs) {
            conv.getParticipantIds().size();
            conv.getParticipantNames().size();
            List<Long> otherIds = conv.getParticipantIds().stream()
                    .filter(id -> !id.equals(userId))
                    .toList();
            if (!otherIds.isEmpty()) {
                Long partnerId = otherIds.get(0);
                String name = conv.getParticipantNames().get(partnerId);
                if (name == null) {
                    name = userRepository.findById(partnerId)
                            .map(User::getFullName)
                            .orElse("Utilisateur #" + partnerId);
                }
                conv.setPartnerName(name);
            }
        }
        return convs;
    }

    @Transactional
    public void markAsRead(String conversationId, Long userId) {
        chatStore.markAsRead(conversationId, userId);
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(String conversationId, Long userId) {
        return chatStore.getUnreadCount(conversationId, userId);
    }

    @Transactional(readOnly = true)
    public Conversation getConversationById(String conversationId) {
        Conversation conv = chatStore.getConversation(conversationId);
        if (conv != null) {
            conv.getParticipantIds().size();
            conv.getParticipantNames().size();
        }
        return conv;
    }
}
