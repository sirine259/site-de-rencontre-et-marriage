package com.marriage.repository;

import com.marriage.entity.Interaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface InteractionRepository extends JpaRepository<Interaction, Long> {
    List<Interaction> findByFromUserId(Long fromUserId);
    List<Interaction> findByToUserId(Long toUserId);
    Optional<Interaction> findByFromUserIdAndToUserId(Long fromUserId, Long toUserId);
    boolean existsByFromUserIdAndToUserIdAndType(Long fromUserId, Long toUserId, String type);
    long countByToUserIdAndType(Long toUserId, String type);
}
