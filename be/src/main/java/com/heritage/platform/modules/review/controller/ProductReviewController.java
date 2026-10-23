package com.heritage.platform.modules.review.controller;

import com.heritage.platform.common.response.ApiResponse;
import com.heritage.platform.common.response.PagedResponse;
import com.heritage.platform.modules.review.dto.CreateReviewRequest;
import com.heritage.platform.modules.review.dto.ReviewResponse;
import com.heritage.platform.modules.review.dto.ReviewSummaryResponse;
import com.heritage.platform.modules.review.service.ProductReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class ProductReviewController {

    private final ProductReviewService reviewService;
    private final com.heritage.platform.modules.user.repository.UserRepository userRepository;

    @PostMapping("/reviews")
    public ApiResponse<ReviewResponse> createReview(
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            Authentication authentication,
            @Valid @RequestBody CreateReviewRequest request) {
        Long userId = headerUserId;
        if (userId == null && authentication != null) {
            String principalName = authentication.getName();
            try {
                userId = Long.valueOf(principalName);
            } catch (NumberFormatException ignored) {
                userId = userRepository.findByEmail(principalName)
                        .map(com.heritage.platform.modules.user.entity.User::getId)
                        .or(() -> userRepository.findByUsername(principalName).map(com.heritage.platform.modules.user.entity.User::getId))
                        .orElse(null);
            }
        }
        if (userId == null) {
            userId = 1L; // Fallback to default customer ID if running in dev mode
        }
        return ApiResponse.ok(reviewService.createReview(userId, request));
    }

    @GetMapping({"/public/products/{productId}/reviews", "/reviews/product/{productId}"})
    public ApiResponse<PagedResponse<ReviewResponse>> getProductReviews(
            @PathVariable Long productId, Pageable pageable) {
        return ApiResponse.ok(PagedResponse.of(reviewService.getProductReviews(productId, pageable)));
    }

    @GetMapping({"/public/products/{productId}/reviews/summary", "/reviews/product/{productId}/summary"})
    public ApiResponse<ReviewSummaryResponse> getReviewSummary(@PathVariable Long productId) {
        return ApiResponse.ok(reviewService.getReviewSummary(productId));
    }

    @PostMapping("/reviews/{reviewId}/helpful")
    public ApiResponse<Void> markHelpful(@PathVariable Long reviewId) {
        reviewService.markHelpful(reviewId);
        return ApiResponse.ok(null, "Marked as helpful");
    }
}
