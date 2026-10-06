package com.heritage.platform;

import com.heritage.platform.modules.product.entity.Product;
import com.heritage.platform.modules.product.repository.ProductRepository;
import com.heritage.platform.modules.recommendation.service.RecommendationService;
import com.heritage.platform.modules.review.dto.CreateReviewRequest;
import com.heritage.platform.modules.review.dto.ReviewResponse;
import com.heritage.platform.modules.review.dto.ReviewSummaryResponse;
import com.heritage.platform.modules.review.service.ProductReviewService;
import com.heritage.platform.modules.user.entity.User;
import com.heritage.platform.modules.user.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class ProductReviewAndRecommendationTest {

    @Autowired
    private RecommendationService recommendationService;

    @Autowired
    private ProductReviewService reviewService;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Test
    @DisplayName("RecommendationService: Lấy danh sách sản phẩm nổi bật và tương tự")
    void testRecommendations() {
        Product sampleProduct = productRepository.findAll().stream().findFirst().orElse(null);
        assertNotNull(sampleProduct, "Cần có ít nhất một sản phẩm mẫu trong DB");

        List<Product> similar = recommendationService.getSimilarProducts(sampleProduct.getId(), 4);
        assertNotNull(similar);

        List<Product> popular = recommendationService.getPopularProducts(5);
        assertNotNull(popular);
        assertFalse(popular.isEmpty(), "Danh sách sản phẩm phổ biến không được rỗng");
    }

    @Test
    @DisplayName("ProductReviewService: Tóm tắt điểm số đánh giá tác phẩm")
    void testReviewSummary() {
        Product sampleProduct = productRepository.findAll().stream().findFirst().orElse(null);
        assertNotNull(sampleProduct);

        ReviewSummaryResponse summary = reviewService.getReviewSummary(sampleProduct.getId());
        assertNotNull(summary);
        assertEquals(sampleProduct.getId(), summary.getProductId());
        assertTrue(summary.getAverageRating() >= 0.0);
    }
}
