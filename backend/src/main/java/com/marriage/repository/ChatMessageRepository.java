package com.marriage.repository;

import com.marriage.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, String> {

    List<ChatMessage> findByConversationIdOrderByTimestampAsc(String conversationId);

    long countByConversationId(String conversationId);

    long countByConversationIdAndReadFalseAndSenderIdNot(String conversationId, Long senderId);
}
