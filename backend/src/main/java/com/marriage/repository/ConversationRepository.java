package com.marriage.repository;

import com.marriage.entity.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ConversationRepository extends JpaRepository<Conversation, String> {

    @Query("SELECT c FROM Conversation c JOIN c.participantIds p WHERE p = :userId ORDER BY c.lastMessageTime DESC")
    List<Conversation> findByParticipantIdsContaining(@Param("userId") Long userId);

    @Query("SELECT COUNT(c) FROM Conversation c JOIN c.participantIds p WHERE p = :userId")
    long countByParticipantId(@Param("userId") Long userId);
}
