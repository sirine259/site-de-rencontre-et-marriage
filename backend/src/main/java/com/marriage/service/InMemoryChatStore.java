package com.marriage.service;

import com.marriage.entity.ChatMessage;
import com.marriage.entity.Conversation;
import com.marriage.repository.ChatMessageRepository;
import com.marriage.repository.ConversationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class InMemoryChatStore {

    @Autowired
    private ConversationRepository conversationRepository;

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    @Transactional
    public Conversation createConversation(List<Long> participantIds) {
        Conversation conv = Conversation.builder()
                .id(UUID.randomUUID().toString())
                .participantIds(participantIds)
                .createdAt(LocalDateTime.now())
                .isActive(true)
                .build();
        return conversationRepository.save(conv);
    }

    @Transactional(readOnly = true)
    public Conversation findExistingConversation(List<Long> participantIds) {
        List<Conversation> existing = conversationRepository.findAll();
        for (Conversation conv : existing) {
            conv.getParticipantIds().size();
            if (conv.getParticipantIds().size() == participantIds.size() &&
                    conv.getParticipantIds().containsAll(participantIds) &&
                    participantIds.containsAll(conv.getParticipantIds())) {
                return conv;
            }
        }
        return null;
    }

    @Transactional
    public ChatMessage sendMessage(String conversationId, Long senderId, String senderName,
                                    String content, String messageType, String mediaUrl) {
        Conversation conv = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("Conversation not found"));

        ChatMessage msg = ChatMessage.builder()
                .id(UUID.randomUUID().toString())
                .conversationId(conversationId)
                .senderId(senderId)
                .senderName(senderName)
                .content(content)
                .mediaUrl(mediaUrl)
                .timestamp(LocalDateTime.now())
                .messageType(messageType != null ? messageType : "TEXT")
                .read(false)
                .build();

        msg = chatMessageRepository.save(msg);

        conv.setLastMessage(messageType != null && messageType.equals("IMAGE") ? "[Photo]" : content);
        conv.setLastMessageTime(msg.getTimestamp());
        conversationRepository.save(conv);

        return msg;
    }

    public List<ChatMessage> getMessages(String conversationId) {
        return chatMessageRepository.findByConversationIdOrderByTimestampAsc(conversationId);
    }

    public List<Conversation> getUserConversations(Long userId) {
        return conversationRepository.findByParticipantIdsContaining(userId);
    }

    public Conversation getConversation(String conversationId) {
        return conversationRepository.findById(conversationId).orElse(null);
    }

    public long getTotalConversations() {
        return conversationRepository.count();
    }

    public long getTotalMessages() {
        return chatMessageRepository.count();
    }

    @Transactional
    public void markAsRead(String conversationId, Long userId) {
        List<ChatMessage> msgs = chatMessageRepository
                .findByConversationIdOrderByTimestampAsc(conversationId);
        for (ChatMessage m : msgs) {
            if (!m.getSenderId().equals(userId) && !m.isRead()) {
                m.setRead(true);
                chatMessageRepository.save(m);
            }
        }
    }

    public long getUnreadCount(String conversationId, Long userId) {
        return chatMessageRepository.countByConversationIdAndReadFalseAndSenderIdNot(conversationId, userId);
    }
}
