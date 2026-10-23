package com.heritage.platform.modules.order.controller;

import com.heritage.platform.common.response.ApiResponse;
import com.heritage.platform.modules.order.entity.CustomCommission;
import com.heritage.platform.modules.order.repository.CustomCommissionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping({"/api/v1/commissions", "/api/v1/orders/custom", "/api/v1/artisan/commissions"})
@RequiredArgsConstructor
public class CustomCommissionController {

    private final CustomCommissionRepository commissionRepository;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<CustomCommission> createCommission(
            @RequestHeader(value = "X-User-Id", required = false) Long userId,
            @RequestBody Map<String, Object> body
    ) {
        String datePart = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String code = "BESPOKE-" + datePart + "-" + UUID.randomUUID().toString().substring(0, 4).toUpperCase();

        Long artisanId = body.get("artisanId") instanceof Number n ? n.longValue() : 1L;
        BigDecimal budget = null;
        if (body.get("estimatedBudget") instanceof Number nBudget) {
            budget = BigDecimal.valueOf(nBudget.doubleValue());
        } else if (body.get("budget") instanceof Number nB) {
            budget = BigDecimal.valueOf(nB.doubleValue());
        }

        CustomCommission commission = CustomCommission.builder()
                .commissionCode(code)
                .artisanId(artisanId)
                .artisanName(String.valueOf(body.getOrDefault("artisanName", "Nghệ nhân Bùi Gia Gốm")))
                .craftVillageName(String.valueOf(body.getOrDefault("craftVillageName", "Làng Gốm Bát Tràng")))
                .customerId(userId)
                .customerName(String.valueOf(body.getOrDefault("customerName", "Khách hàng Đặt Chế Tác")))
                .customerPhone(body.get("customerPhone") != null ? String.valueOf(body.get("customerPhone")) : null)
                .customerEmail(body.get("customerEmail") != null ? String.valueOf(body.get("customerEmail")) : null)
                .title(String.valueOf(body.getOrDefault("title", "Đặt chế tác tác phẩm thủ công độc bản")))
                .materialPreference(body.get("materialPreference") != null ? String.valueOf(body.get("materialPreference")) : null)
                .dimensionsRequested(body.get("dimensionsRequested") != null ? String.valueOf(body.get("dimensionsRequested")) : null)
                .inscriptionText(body.get("inscriptionText") != null ? String.valueOf(body.get("inscriptionText")) : null)
                .description(body.get("description") != null ? String.valueOf(body.get("description")) : null)
                .referenceImageUrl(body.get("referenceImageUrl") != null ? String.valueOf(body.get("referenceImageUrl")) : null)
                .estimatedBudget(budget)
                .status("PENDING_QUOTE")
                .build();

        CustomCommission saved = commissionRepository.save(commission);
        return ApiResponse.ok(saved, "Gửi yêu cầu đặt chế tác thủ công riêng thành công! Nghệ nhân sẽ phản hồi báo giá trong 24 giờ.");
    }

    @GetMapping({"", "/artisan", "/my"})
    public ApiResponse<List<CustomCommission>> getCommissions(
            @RequestParam(required = false) Long artisanId,
            @RequestHeader(value = "X-User-Id", required = false) Long userId
    ) {
        List<CustomCommission> list;
        if (artisanId != null) {
            list = commissionRepository.findByArtisanIdOrderByCreatedAtDesc(artisanId);
        } else if (userId != null) {
            list = commissionRepository.findByCustomerIdOrderByCreatedAtDesc(userId);
            if (list.isEmpty()) {
                list = commissionRepository.findAll();
            }
        } else {
            list = commissionRepository.findAll();
        }
        return ApiResponse.ok(list, "Lấy danh sách yêu cầu chế tác riêng thành công");
    }

    @PutMapping({"/{id}/status", "/{id}/quote"})
    public ApiResponse<CustomCommission> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body
    ) {
        CustomCommission commission = commissionRepository.findById(id)
                .orElseThrow(() -> new com.heritage.platform.common.exception.BusinessException("NOT_FOUND", "Không tìm thấy yêu cầu chế tác"));
        if (body.get("status") != null) {
            commission.setStatus(String.valueOf(body.get("status")).toUpperCase());
        } else if (body.get("quotedPrice") != null) {
            commission.setStatus("QUOTED");
        }
        if (body.get("estimatedBudget") instanceof Number nBudget) {
            commission.setEstimatedBudget(BigDecimal.valueOf(nBudget.doubleValue()));
        } else if (body.get("quotedPrice") instanceof Number nQuote) {
            commission.setEstimatedBudget(BigDecimal.valueOf(nQuote.doubleValue()));
        }
        return ApiResponse.ok(commissionRepository.save(commission), "Cập nhật trạng thái yêu cầu chế tác thành công");
    }
}
