package com.marriage.repository;

import com.marriage.entity.VerificationDocument;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VerificationDocumentRepository extends JpaRepository<VerificationDocument, Long> {
    List<VerificationDocument> findByUserId(Long userId);
    List<VerificationDocument> findByStatus(String status);
}
