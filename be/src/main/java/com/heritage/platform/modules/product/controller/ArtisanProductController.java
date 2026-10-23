package com.heritage.platform.modules.product.controller;

import com.heritage.platform.common.exception.BusinessException;
import com.heritage.platform.common.response.ApiResponse;
import com.heritage.platform.modules.product.dto.ApproveSkuRequest;
import com.heritage.platform.modules.product.dto.CreateProductRequest;
import com.heritage.platform.modules.product.dto.QuickSubmitProductRequest;
import com.heritage.platform.modules.product.entity.Product;
import com.heritage.platform.modules.product.service.ProductService;
import com.heritage.platform.modules.user.repository.UserRepository;
import com.heritage.platform.security.SimpleRateLimiter;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequiredArgsConstructor
public class ArtisanProductController {

    private final ProductService productService;
    private final UserRepository userRepository;
    private final SimpleRateLimiter rateLimiter;

    @PostMapping("/api/v1/artisans/products/quick-submit")
    @PreAuthorize("hasAnyRole('ARTISAN', 'ADMIN')")
    public ApiResponse<Product> quickSubmitProduct(
            HttpServletRequest httpRequest,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestAttribute(value = "X-Auth-User-Id", required = false) Long authUserId,
            Authentication authentication,
            @Valid @RequestBody QuickSubmitProductRequest request
    ) {
        // Rate limit: tối đa 15 lần nộp sản phẩm trong 1 phút để chống spam / brute-force
        String clientIp = httpRequest != null ? httpRequest.getRemoteAddr() : "unknown";
        String rateKey = "quick-submit:" + (authUserId != null ? authUserId : clientIp);
        if (!rateLimiter.tryAcquire(rateKey, 15, 60_000)) {
            log.warn("[RATE_LIMIT_BLOCKED] Nghệ nhân thao tác nộp sản phẩm quá nhanh: {}", rateKey);
            throw new BusinessException("Bạn đang thao tác quá nhanh. Vui lòng thử lại sau 1 phút.");
        }

        Long userId = authUserId != null ? authUserId : headerUserId;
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

        Product product = productService.quickSubmitProduct(userId, request);
        return ApiResponse.ok(product, "Nộp sản phẩm độc bản thành công, đang chờ thẩm định");
    }

    @PostMapping("/api/v1/products")
    @PreAuthorize("hasAnyRole('ARTISAN', 'ADMIN')")
    public ApiResponse<Product> createSku(
            @RequestHeader(value = "X-User-Id", required = false) Long userId,
            @Valid @RequestBody CreateProductRequest request
    ) {
        Product product = productService.createProduct(request);
        return ApiResponse.ok(product, "Khai báo mẫu mã SKU thành công");
    }

    @GetMapping("/api/v1/artisans/products")
    @PreAuthorize("hasAnyRole('ARTISAN', 'VILLAGE_ADMIN', 'ADMIN')")
    public ApiResponse<List<Product>> getMyArtisanProducts(
            @RequestParam(required = false, defaultValue = "1") Long artisanId,
            @RequestHeader(value = "X-User-Id", required = false) Long userId
    ) {
        List<Product> list = productService.getProductsByArtisan(artisanId);
        return ApiResponse.ok(list, "Lấy danh mục sản phẩm của nghệ nhân thành công");
    }

    @GetMapping({"/api/v1/villages/products/pending", "/api/v1/villages/skus/pending"})
    @PreAuthorize("hasAnyRole('VILLAGE_ADMIN', 'SUPER_ADMIN', 'ADMIN')")
    public ApiResponse<List<Product>> getPendingVillageProducts(
            @RequestParam(required = false, defaultValue = "1") Long villageId,
            @RequestHeader(value = "X-User-Id", required = false) Long userId
    ) {
        List<Product> list = productService.getPendingProductsForVillage(villageId);
        return ApiResponse.ok(list, "Lấy danh sách mẫu sản phẩm chờ duyệt thành công");
    }

    @PutMapping({"/api/v1/villages/products/{id}/approve", "/api/v1/villages/skus/{id}/review"})
    @PreAuthorize("hasAnyRole('VILLAGE_ADMIN', 'SUPER_ADMIN', 'ADMIN')")
    public ApiResponse<Product> reviewSku(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Id", required = false) Long userId,
            @Valid @RequestBody ApproveSkuRequest request
    ) {
        Product product = productService.reviewProduct(id, userId, request.isApprovedAction(), request.getRejectionReason());
        return ApiResponse.ok(product, "Đánh giá mẫu mã SKU thành công");
    }
}
