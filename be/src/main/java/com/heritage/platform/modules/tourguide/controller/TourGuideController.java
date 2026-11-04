package com.heritage.platform.modules.tourguide.controller;

import com.heritage.platform.common.exception.BusinessException;
import com.heritage.platform.common.response.ApiResponse;
import com.heritage.platform.modules.tourguide.dto.*;
import com.heritage.platform.modules.tourguide.entity.GroupSession;
import com.heritage.platform.modules.tourguide.entity.TourGuideProfile;
import com.heritage.platform.modules.tourguide.service.GroupSessionService;
import com.heritage.platform.modules.tourguide.service.TourGuideService;
import com.heritage.platform.modules.user.entity.User;
import com.heritage.platform.modules.user.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/v1/guide")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('TOUR_GUIDE', 'SUPER_ADMIN')")
public class TourGuideController {

    private final TourGuideService tourGuideService;
    private final GroupSessionService groupSessionService;
    private final UserRepository userRepository;

    /**
     * Lấy ID hồ sơ HDV hiện tại từ Authentication Context hoặc Header
     */
    private Long resolveCurrentGuideId(Long authGuideId, Long headerGuideId) {
        if (authGuideId != null) {
            return authGuideId;
        }
        if (headerGuideId != null) {
            return headerGuideId;
        }
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getName() != null && !"anonymousUser".equals(auth.getName())) {
            User user = userRepository.findByEmail(auth.getName())
                    .or(() -> userRepository.findByUsername(auth.getName()))
                    .orElse(null);
            if (user != null) {
                try {
                    TourGuideProfile profile = tourGuideService.getProfileByUserId(user.getId());
                    return profile.getId();
                } catch (Exception ignored) {}
            }
        }
        throw new BusinessException("GUIDE_UNAUTHORIZED", "Không xác định được danh tính Hướng dẫn viên du lịch");
    }

    /**
     * Xem hồ sơ Hướng dẫn viên hiện tại
     */
    @GetMapping("/profile")
    public ApiResponse<TourGuideProfileResponse> getCurrentProfile(
            @RequestAttribute(value = "X-Auth-Tour-Guide-Id", required = false) Long authGuideId,
            @RequestHeader(value = "X-Tour-Guide-Id", required = false) Long headerGuideId
    ) {
        Long guideId = resolveCurrentGuideId(authGuideId, headerGuideId);
        TourGuideProfile profile = tourGuideService.getProfileById(guideId);
        return ApiResponse.ok(tourGuideService.toResponse(profile), "Lấy thông tin hồ sơ HDV thành công");
    }

    /**
     * Xem thống kê hoạt động & doanh số HDV
     */
    @GetMapping("/stats")
    public ApiResponse<TourGuideStatsResponse> getStats(
            @RequestAttribute(value = "X-Auth-Tour-Guide-Id", required = false) Long authGuideId,
            @RequestHeader(value = "X-Tour-Guide-Id", required = false) Long headerGuideId
    ) {
        Long guideId = resolveCurrentGuideId(authGuideId, headerGuideId);
        TourGuideStatsResponse stats = tourGuideService.getStats(guideId);
        return ApiResponse.ok(stats, "Lấy thống kê hoạt động HDV thành công");
    }

    /**
     * Khởi tạo Phiên Dẫn Đoàn Mới (Group Session)
     */
    @PostMapping("/sessions")
    public ApiResponse<GroupSessionResponse> createSession(
            @RequestAttribute(value = "X-Auth-Tour-Guide-Id", required = false) Long authGuideId,
            @RequestHeader(value = "X-Tour-Guide-Id", required = false) Long headerGuideId,
            @Valid @RequestBody CreateGroupSessionRequest request
    ) {
        Long guideId = resolveCurrentGuideId(authGuideId, headerGuideId);
        GroupSession session = groupSessionService.createGroupSession(guideId, request);
        return ApiResponse.ok(groupSessionService.toResponse(session), "Khởi tạo phiên đoàn thành công");
    }

    /**
     * Lấy danh sách các phiên đoàn đang hoạt động
     */
    @GetMapping("/sessions/active")
    public ApiResponse<List<GroupSessionResponse>> getActiveSessions(
            @RequestAttribute(value = "X-Auth-Tour-Guide-Id", required = false) Long authGuideId,
            @RequestHeader(value = "X-Tour-Guide-Id", required = false) Long headerGuideId
    ) {
        Long guideId = resolveCurrentGuideId(authGuideId, headerGuideId);
        List<GroupSessionResponse> responses = groupSessionService.getActiveSessions(guideId)
                .stream()
                .map(groupSessionService::toResponse)
                .toList();
        return ApiResponse.ok(responses, "Lấy danh sách phiên đoàn đang hoạt động thành công");
    }

    /**
     * Lấy toàn bộ lịch sử các phiên đoàn
     */
    @GetMapping("/sessions")
    public ApiResponse<List<GroupSessionResponse>> getAllSessions(
            @RequestAttribute(value = "X-Auth-Tour-Guide-Id", required = false) Long authGuideId,
            @RequestHeader(value = "X-Tour-Guide-Id", required = false) Long headerGuideId
    ) {
        Long guideId = resolveCurrentGuideId(authGuideId, headerGuideId);
        List<GroupSessionResponse> responses = groupSessionService.getAllSessions(guideId)
                .stream()
                .map(groupSessionService::toResponse)
                .toList();
        return ApiResponse.ok(responses, "Lấy toàn bộ phiên đoàn thành công");
    }

    /**
     * Đóng / Hoàn thành phiên đoàn
     */
    @PutMapping("/sessions/{sessionId}/complete")
    public ApiResponse<GroupSessionResponse> completeSession(
            @PathVariable Long sessionId,
            @RequestAttribute(value = "X-Auth-Tour-Guide-Id", required = false) Long authGuideId,
            @RequestHeader(value = "X-Tour-Guide-Id", required = false) Long headerGuideId
    ) {
        Long guideId = resolveCurrentGuideId(authGuideId, headerGuideId);
        GroupSession completed = groupSessionService.completeSession(guideId, sessionId);
        return ApiResponse.ok(groupSessionService.toResponse(completed), "Đóng phiên đoàn thành công");
    }
}
