package com.marriage.dto.request;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AiMatchFeedback {

    private Long matchId;
    private String feedback;
    private Integer rating;
}
