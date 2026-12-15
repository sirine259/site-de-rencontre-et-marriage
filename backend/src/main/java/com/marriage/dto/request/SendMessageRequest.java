package com.marriage.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data @NoArgsConstructor @AllArgsConstructor
public class SendMessageRequest {
    @NotBlank(message = "Le message ne peut pas etre vide")
    private String content;
}
