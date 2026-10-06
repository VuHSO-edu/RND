package com.heritage.platform.modules.review.service;

import com.heritage.platform.common.exception.BusinessException;
import com.heritage.platform.modules.order.entity.Order;
import com.heritage.platform.modules.product.entity.Product;
import com.heritage.platform.modules.user.entity.User;
import com.heritage.platform.modules.order.repository.OrderRepository;
import com.heritage.platform.modules.product.repository.ProductRepository;
import com.heritage.platform.modules.user.repository.UserRepository;
import com.heritage.platform.modules.review.dto.CreateReviewRequest;
import com.heritage.platform.modules.review.dto.ReviewResponse;
import com.heritage.platform.modules.review.dto.ReviewSummaryResponse;
import com.heritage.platform.modules.review.entity.ProductReview;
import com.heritage.platform.modules.review.repository.ProductReviewRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProductReviewService {

    private final ProductReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    @Transactional
    public ReviewResponse createReview(Long userId, CreateReviewRequest request) {
        log.info("User {} creating review for product {}", userId, request.getProductId());

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException("USER_NOT_FOUND", "User not found"));

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new BusinessException("PRODUCT_NOT_FOUND", "Product not found"));

        if (reviewRepository.existsByReviewerIdAndProductId(userId, request.getProductId())) {
            throw new BusinessException("REVIEW_ALREADY_EXISTS", "You have already reviewed this product");
        }

        Order order = null;
        boolean isVerifiedPurchase = false;

        if (request.getOrderId() != null) {
            order = orderRepository.findById(request.getOrderId())
                    .orElseThrow(() -> new BusinessException("ORDER_NOT_FOUND", "Order not found"));
            
            if (!order.getCustomer().getId().equals(userId)) {
                throw new BusinessException("INVALID_ORDER", "Order does not belong to user");
            }
            if (!"DELIVERED".equals(order.getShippingStatus())) {
                throw new BusinessException("ORDER_NOT_DELIVERED", "Can only review delivered orders");
            }
            
            boolean hasProduct = order.getItems().stream()
                    .anyMatch(item -> item.getProduct().getId().equals(product.getId()));
            
            if (!hasProduct) {
                throw new BusinessException("PRODUCT_NOT_IN_ORDER", "Product is not part of this order");
            }
            isVerifiedPurchase = true;
        } else {
            List<Order> userOrders = orderRepository.findByCustomerIdOrderByCreatedAtDesc(userId);
            if (userOrders != null) {
                List<Order> deliveredOrders = userOrders.stream()
                        .filter(o -> "DELIVERED".equals(o.getShippingStatus()))
                        .collect(Collectors.toList());
                        
                for (Order o : deliveredOrders) {
                    boolean found = o.getItems().stream()
                            .anyMatch(item -> item.getProduct().getId().equals(product.getId()));
                    if (found) {
                        order = o;
                        isVerifiedPurchase = true;
                        break;
                    }
                }
            }
            
            if (!isVerifiedPurchase) {
                throw new BusinessException("UNVERIFIED_PURCHASE", "You must purchase this product before reviewing it");
            }
        }

        ProductReview review = ProductReview.builder()
                .product(product)
                .reviewer(user)
                .order(order)
                .rating(request.getRating())
                .comment(request.getComment())
                .imageUrls(request.getImageUrls())
                .isVerifiedPurchase(isVerifiedPurchase)
                .status("PUBLISHED")
                .helpfulCount(0)
                .build();

        ProductReview savedReview = reviewRepository.save(review);
        return mapToResponse(savedReview);
    }

    @Transactional(readOnly = true)
    public Page<ReviewResponse> getProductReviews(Long productId, Pageable pageable) {
        return reviewRepository.findByProductIdAndStatusOrderByCreatedAtDesc(productId, "PUBLISHED", pageable)
                .map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public ReviewSummaryResponse getReviewSummary(Long productId) {
        long totalReviews = reviewRepository.countByProductIdAndStatus(productId, "PUBLISHED");
        Double avg = reviewRepository.averageRatingByProductId(productId);
        
        List<Object[]> counts = reviewRepository.countRatingsByProductId(productId);
        Map<Integer, Long> distribution = new HashMap<>();
        for (int i = 1; i <= 5; i++) {
            distribution.put(i, 0L);
        }
        
        for (Object[] row : counts) {
            Integer rating = (Integer) row[0];
            Long count = (Long) row[1];
            distribution.put(rating, count);
        }

        return ReviewSummaryResponse.builder()
                .productId(productId)
                .averageRating(avg != null ? Math.round(avg * 10.0) / 10.0 : 0.0)
                .totalReviews(totalReviews)
                .ratingDistribution(distribution)
                .build();
    }

    @Transactional
    public void markHelpful(Long reviewId) {
        ProductReview review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new BusinessException("REVIEW_NOT_FOUND", "Review not found"));
        
        review.setHelpfulCount(review.getHelpfulCount() + 1);
        reviewRepository.save(review);
    }

    private ReviewResponse mapToResponse(ProductReview review) {
        return ReviewResponse.builder()
                .id(review.getId())
                .productId(review.getProduct().getId())
                .productName(review.getProduct().getName())
                .reviewerName(review.getReviewer().getFullName())
                .rating(review.getRating())
                .comment(review.getComment())
                .imageUrls(review.getImageUrls())
                .isVerifiedPurchase(review.getIsVerifiedPurchase())
                .helpfulCount(review.getHelpfulCount())
                .createdAt(review.getCreatedAt())
                .build();
    }
}
