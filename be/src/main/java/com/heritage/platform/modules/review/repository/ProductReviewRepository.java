package com.heritage.platform.modules.review.repository;

import com.heritage.platform.modules.review.entity.ProductReview;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductReviewRepository extends JpaRepository<ProductReview, Long> {

    Page<ProductReview> findByProductIdAndStatusOrderByCreatedAtDesc(Long productId, String status, Pageable pageable);

    List<ProductReview> findByReviewerIdOrderByCreatedAtDesc(Long reviewerId);

    boolean existsByReviewerIdAndProductId(Long reviewerId, Long productId);

    long countByProductIdAndStatus(Long productId, String status);

    @Query("SELECT AVG(pr.rating) FROM ProductReview pr WHERE pr.product.id = :productId AND pr.status = 'PUBLISHED' AND pr.isDeleted = false")
    Double averageRatingByProductId(@Param("productId") Long productId);

    @Query("SELECT pr.rating as rating, COUNT(pr.id) as count FROM ProductReview pr WHERE pr.product.id = :productId AND pr.status = 'PUBLISHED' AND pr.isDeleted = false GROUP BY pr.rating")
    List<Object[]> countRatingsByProductId(@Param("productId") Long productId);
}
