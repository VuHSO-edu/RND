package com.heritage.platform.modules.recommendation.service;

import com.heritage.platform.common.exception.BusinessException;
import com.heritage.platform.modules.product.entity.Product;
import com.heritage.platform.modules.product.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class RecommendationService {

    private final ProductRepository productRepository;

    @Transactional(readOnly = true)
    public List<Product> getSimilarProducts(Long productId, int limit) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new BusinessException("PRODUCT_NOT_FOUND", "Product not found"));

        Page<Product> products = productRepository.findByCategoryIdAndStatusAndIsDeletedFalse(
                product.getCategoryId(), "PUBLISHED", PageRequest.of(0, limit + 5)
        );

        return products.getContent().stream()
                .filter(p -> !p.getId().equals(productId))
                .limit(limit)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<Product> getPopularProducts(int limit) {
        // Since we don't have a specific popular query, fetch recently created published products
        Page<Product> products = productRepository.findByStatusAndIsDeletedFalse(
                "PUBLISHED", 
                PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "createdAt"))
        );
        return products.getContent();
    }
}
