package com.heritage.platform.modules.review.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReviewResponse {
    private Long id;
    private Long productId;
    private String productName;
    private String reviewerName;
    private Integer rating;
    private String comment;
    private String imageUrls;
    private Boolean isVerifiedPurchase;
    private Integer helpfulCount;
    private Instant createdAt;
}
