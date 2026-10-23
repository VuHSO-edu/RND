package com.heritage.platform.modules.admin.controller;

import com.heritage.platform.common.response.ApiResponse;
import com.heritage.platform.modules.admin.dto.VerifyVillageRequest;
import com.heritage.platform.modules.admin.service.AdminVillageService;
import com.heritage.platform.modules.village.entity.CraftVillage;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
public class AdminVillageController {

    private final AdminVillageService adminVillageService;
    private final com.heritage.platform.modules.passport.service.PassportService passportService;

    @GetMapping("/villages/pending")
    public ApiResponse<List<CraftVillage>> getPendingVillages() {
        return ApiResponse.ok(adminVillageService.getPendingVillages(), "Lấy danh sách làng nghề chờ duyệt thành công");
    }

    @PutMapping("/villages/{id}/verify")
    public ApiResponse<CraftVillage> verifyVillage(
            @PathVariable Long id,
            @Valid @RequestBody VerifyVillageRequest request
    ) {
        CraftVillage village = adminVillageService.verifyVillage(id, request);
        return ApiResponse.ok(village, "Cập nhật trạng thái duyệt làng nghề thành công");
    }

    @GetMapping("/passports/anomalies")
    public ApiResponse<List<java.util.Map<String, Object>>> getPassportAnomalies() {
        return ApiResponse.ok(passportService.getFlaggedAnomalies(), "Lấy danh sách cảnh báo quét mã QR bất thường thành công");
    }

    @PutMapping("/passports/{code}/resolve")
    public ApiResponse<java.util.Map<String, Object>> resolvePassportAnomaly(
            @PathVariable String code,
            @RequestBody(required = false) java.util.Map<String, Object> body
    ) {
        String action = body != null && body.get("action") != null ? String.valueOf(body.get("action")) : "RESOLVED";
        return ApiResponse.ok(
                java.util.Map.of("passportCode", code, "status", action, "resolvedAt", java.time.Instant.now().toString()),
                "Đã xử lý cảnh báo an ninh cho mã hộ chiếu " + code
        );
    }
}
