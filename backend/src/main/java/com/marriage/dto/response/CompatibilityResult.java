package com.marriage.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CompatibilityResult {

    private double score;
    private String summary;
    private List<String> strengths;
    private List<String> weaknesses;
}
