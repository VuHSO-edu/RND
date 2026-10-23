package com.heritage.platform.modules.recommendation.controller;

import com.heritage.platform.common.response.ApiResponse;
import com.heritage.platform.modules.product.entity.Product;
import com.heritage.platform.modules.recommendation.service.RecommendationService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class RecommendationController {

    private final RecommendationService recommendationService;

    @GetMapping({"/public/products/{productId}/similar", "/recommendations/similar/{productId}"})
    public ApiResponse<List<Product>> getSimilarProducts(
            @PathVariable Long productId,
            @RequestParam(defaultValue = "6") int limit) {
        return ApiResponse.ok(recommendationService.getSimilarProducts(productId, limit));
    }

    @GetMapping({"/public/products/popular", "/recommendations/popular"})
    public ApiResponse<List<Product>> getPopularProducts(
            @RequestParam(defaultValue = "10") int limit) {
        return ApiResponse.ok(recommendationService.getPopularProducts(limit));
    }
}
