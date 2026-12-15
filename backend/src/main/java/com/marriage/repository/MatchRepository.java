package com.marriage.repository;

import com.marriage.entity.Match;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MatchRepository extends JpaRepository<Match, Long> {
    List<Match> findByUserId1OrUserId2(Long userId1, Long userId2);
    Optional<Match> findByUserId1AndUserId2(Long userId1, Long userId2);
    List<Match> findByUserId1AndStatus(Long userId1, String status);
    List<Match> findByUserId2AndStatus(Long userId2, String status);
}
