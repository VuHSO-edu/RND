package com.heritage.platform.modules.storage.controller;

import com.heritage.platform.common.exception.BusinessException;
import com.heritage.platform.common.response.ApiResponse;
import com.heritage.platform.modules.storage.dto.FileUploadResponse;
import com.heritage.platform.modules.storage.service.StorageService;
import com.heritage.platform.security.SimpleRateLimiter;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@Slf4j
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class StorageController {

    private final StorageService storageService;
    private final SimpleRateLimiter rateLimiter;

    private void enforceUploadRateLimit(HttpServletRequest request) {
        String clientIp = getClientIp(request);
        // Rate limit: tối đa 20 lượt upload trong 1 phút từ 1 IP để chống DoS tài nguyên
        if (!rateLimiter.tryAcquire("upload:" + clientIp, 20, 60_000)) {
            log.warn("[RATE_LIMIT_BLOCKED] Upload tệp quá tần suất từ IP: {}", clientIp);
            throw new BusinessException("Tần suất tải tệp quá nhanh. Vui lòng thử lại sau 1 phút.");
        }
    }

    private String getClientIp(HttpServletRequest request) {
        String xfHeader = request.getHeader("X-Forwarded-For");
        if (xfHeader == null || xfHeader.isBlank()) {
            return request.getRemoteAddr();
        }
        return xfHeader.split(",")[0].trim();
    }

    @PostMapping(value = {"/public/storage/upload/image", "/storage/upload"}, consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('ARTISAN', 'VILLAGE_ADMIN', 'SUPER_ADMIN', 'ADMIN', 'CUSTOMER')")
    public ApiResponse<FileUploadResponse> uploadImage(HttpServletRequest request, @RequestParam("file") MultipartFile file) {
        enforceUploadRateLimit(request);
        FileUploadResponse response = storageService.uploadImage(file);
        return ApiResponse.ok(response, "Tải ảnh lên thành công");
    }

    @PostMapping(value = {"/public/storage/upload/video", "/media/upload-video"}, consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('ARTISAN', 'VILLAGE_ADMIN', 'SUPER_ADMIN', 'ADMIN')")
    public ApiResponse<FileUploadResponse> uploadVideo(HttpServletRequest request, @RequestParam("file") MultipartFile file) {
        enforceUploadRateLimit(request);
        FileUploadResponse response = storageService.uploadVideo(file);
        return ApiResponse.ok(response, "Tải video lên thành công");
    }

    @PostMapping(value = {"/public/storage/upload/model-3d", "/storage/upload/model-3d", "/media/upload-model-3d"}, consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('ARTISAN', 'VILLAGE_ADMIN', 'SUPER_ADMIN', 'ADMIN')")
    public ApiResponse<FileUploadResponse> uploadModel3D(HttpServletRequest request, @RequestParam("file") MultipartFile file) {
        enforceUploadRateLimit(request);
        FileUploadResponse response = storageService.uploadModel3D(file);
        return ApiResponse.ok(response, "Tải mô hình 3D (.glb/.gltf) lên thành công");
    }

    @PostMapping(value = {"/public/storage/media/upload", "/media/upload"}, consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('ARTISAN', 'VILLAGE_ADMIN', 'SUPER_ADMIN', 'ADMIN')")
    public ApiResponse<FileUploadResponse> uploadMedia(HttpServletRequest request, @RequestParam("file") MultipartFile file) {
        enforceUploadRateLimit(request);
        String contentType = file.getContentType();
        FileUploadResponse response;
        if (contentType != null && contentType.startsWith("video/")) {
            response = storageService.uploadVideo(file);
        } else {
            response = storageService.uploadImage(file);
        }
        return ApiResponse.ok(response, "Tải tệp media lên thành công");
    }

    @DeleteMapping({"/public/storage", "/storage"})
    @PreAuthorize("hasAnyRole('ARTISAN', 'VILLAGE_ADMIN', 'SUPER_ADMIN', 'ADMIN')")
    public ApiResponse<String> deleteFile(@RequestParam("objectKey") String objectKey) {
        storageService.deleteFile(objectKey);
        return ApiResponse.ok("success", "Đã xóa tệp tin thành công");
    }
}
