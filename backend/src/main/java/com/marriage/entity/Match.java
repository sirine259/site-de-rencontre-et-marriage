package com.marriage.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "matches")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Match {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId1;
    private Long userId2;
    private Double score;
    private String status;

    @Lob
    @Column(columnDefinition = "TEXT")
    private String compatibilityResult;

    private String user1Action;
    private String user2Action;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
