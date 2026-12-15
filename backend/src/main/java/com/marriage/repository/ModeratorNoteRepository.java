package com.marriage.repository;

import com.marriage.entity.ModeratorNote;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ModeratorNoteRepository extends JpaRepository<ModeratorNote, Long> {
    List<ModeratorNote> findByUserIdOrderByCreatedAtDesc(Long userId);
}
