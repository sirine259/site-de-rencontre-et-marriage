package com.marriage.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "moderator_notes")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ModeratorNote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId;
    private Long moderatorId;
    private String note;
    private LocalDateTime createdAt;
}
