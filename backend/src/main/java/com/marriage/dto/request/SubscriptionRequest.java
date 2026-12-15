package com.marriage.dto.request;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data @NoArgsConstructor @AllArgsConstructor
public class SubscriptionRequest {
    private String tier;
    private String paymentMethodId;
}
