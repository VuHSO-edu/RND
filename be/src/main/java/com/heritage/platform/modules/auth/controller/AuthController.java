package com.heritage.platform.modules.auth.controller;

import com.heritage.platform.common.exception.BusinessException;
import com.heritage.platform.common.response.ApiResponse;
import com.heritage.platform.modules.auth.dto.AuthResponse;
import com.heritage.platform.modules.auth.dto.LoginRequest;
import com.heritage.platform.modules.auth.dto.RegisterRequest;
import com.heritage.platform.modules.auth.service.AuthService;
import com.heritage.platform.security.SimpleRateLimiter;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final SimpleRateLimiter rateLimiter;

    @PostMapping("/register")
    public ApiResponse<AuthResponse> register(
            HttpServletRequest request,
            @Valid @RequestBody RegisterRequest registerRequest
    ) {
        String clientIp = getClientIp(request);
        // Rate limit: tối đa 5 lần đăng ký trong 1 phút từ 1 IP
        if (!rateLimiter.tryAcquire("register:" + clientIp, 5, 60_000)) {
            log.warn("[RATE_LIMIT_BLOCKED] Đăng ký quá nhanh từ IP: {}", clientIp);
            throw new BusinessException("Bạn đã gửi yêu cầu quá nhiều lần. Vui lòng thử lại sau 1 phút.");
        }

        AuthResponse response = authService.register(registerRequest);
        return ApiResponse.ok(response, "Đăng ký tài khoản thành công");
    }

    @PostMapping("/login")
    public ApiResponse<AuthResponse> login(
            HttpServletRequest request,
            @Valid @RequestBody LoginRequest loginRequest
    ) {
        String clientIp = getClientIp(request);
        // Rate limit: tối đa 10 lần đăng nhập thất bại/thử nghiệm trong 1 phút từ 1 IP (Chống Brute-Force)
        if (!rateLimiter.tryAcquire("login:" + clientIp, 10, 60_000)) {
            log.warn("[RATE_LIMIT_BLOCKED] Phát hiện dấu hiệu Brute-force Login từ IP: {}", clientIp);
            throw new BusinessException("Phát hiện quá nhiều lượt đăng nhập liên tiếp. Vui lòng thử lại sau ít phút.");
        }

        AuthResponse response = authService.login(loginRequest);
        return ApiResponse.ok(response, "Đăng nhập thành công");
    }

    @GetMapping("/me")
    public ApiResponse<AuthResponse> getCurrentUser(
            org.springframework.security.core.Authentication authentication,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId
    ) {
        String principal = authentication != null ? authentication.getName() : null;
        AuthResponse response = authService.getCurrentUser(principal, headerUserId);
        return ApiResponse.ok(response, "Lấy thông tin tài khoản hiện hành thành công");
    }

    private String getClientIp(HttpServletRequest request) {
        String xfHeader = request.getHeader("X-Forwarded-For");
        if (xfHeader == null || xfHeader.isBlank()) {
            return request.getRemoteAddr();
        }
        return xfHeader.split(",")[0].trim();
    }
}
