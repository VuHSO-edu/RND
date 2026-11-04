package com.heritage.platform.modules.tourguide.service;

import com.heritage.platform.common.exception.BusinessException;
import com.heritage.platform.common.util.SlugUtils;
import com.heritage.platform.modules.tourguide.dto.CreateTourGuideRequest;
import com.heritage.platform.modules.tourguide.dto.TourGuideProfileResponse;
import com.heritage.platform.modules.tourguide.dto.TourGuideStatsResponse;
import com.heritage.platform.modules.tourguide.entity.GroupSession;
import com.heritage.platform.modules.tourguide.entity.TourGuideProfile;
import com.heritage.platform.modules.tourguide.repository.GroupSessionRepository;
import com.heritage.platform.modules.tourguide.repository.TourGuideProfileRepository;
import com.heritage.platform.modules.user.entity.User;
import com.heritage.platform.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Random;

@Slf4j
@Service
@RequiredArgsConstructor
public class TourGuideService {

    private final TourGuideProfileRepository tourGuideProfileRepository;
    private final GroupSessionRepository groupSessionRepository;
    private final UserRepository userRepository;

    @Transactional
    public TourGuideProfile createTourGuideProfile(Long userId, CreateTourGuideRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException("USER_NOT_FOUND", "Không tìm thấy thông tin tài khoản"));

        if (tourGuideProfileRepository.findByUserIdAndIsDeletedFalse(userId).isPresent()) {
            throw new BusinessException("DUPLICATE_PROFILE", "Tài khoản này đã đăng ký hồ sơ Hướng dẫn viên du lịch");
        }

        String licenseNumber = request.getLicenseNumber().trim();
        if (tourGuideProfileRepository.existsByLicenseNumberAndIsDeletedFalse(licenseNumber)) {
            throw new BusinessException("DUPLICATE_LICENSE", "Số thẻ Hướng dẫn viên '" + licenseNumber + "' đã được sử dụng trên hệ thống");
        }

        String refCode = request.getReferralCode();
        if (refCode == null || refCode.isBlank()) {
            refCode = generateUniqueReferralCode(user.getFullName());
        } else {
            refCode = refCode.trim().toUpperCase(Locale.ROOT);
            if (tourGuideProfileRepository.existsByReferralCodeAndIsDeletedFalse(refCode)) {
                throw new BusinessException("DUPLICATE_REF_CODE", "Mã giới thiệu '" + refCode + "' đã tồn tại");
            }
        }

        // Cập nhật role cho User nếu chưa phải ROLE_TOUR_GUIDE
        if (!"ROLE_TOUR_GUIDE".equalsIgnoreCase(user.getRole())) {
            user.setRole("ROLE_TOUR_GUIDE");
            userRepository.save(user);
        }

        TourGuideProfile profile = TourGuideProfile.builder()
                .user(user)
                .licenseNumber(licenseNumber)
                .licenseType(request.getLicenseType() != null ? request.getLicenseType().trim().toUpperCase(Locale.ROOT) : "DOMESTIC")
                .travelAgency(request.getTravelAgency() != null ? request.getTravelAgency().trim() : null)
                .spokenLanguages(request.getSpokenLanguages() != null ? request.getSpokenLanguages().trim() : "vi,en")
                .referralCode(refCode)
                .tier("BRONZE")
                .status("ACTIVE")
                .build();

        log.info("[TOUR_GUIDE] Khởi tạo hồ sơ HDV thành công: userId={}, refCode={}", userId, refCode);
        return tourGuideProfileRepository.save(profile);
    }

    @Transactional(readOnly = true)
    public TourGuideProfile getProfileByUserId(Long userId) {
        return tourGuideProfileRepository.findByUserIdAndIsDeletedFalse(userId)
                .orElseThrow(() -> new BusinessException("PROFILE_NOT_FOUND", "Không tìm thấy hồ sơ Hướng dẫn viên du lịch của tài khoản này"));
    }

    @Transactional(readOnly = true)
    public TourGuideProfile getProfileById(Long id) {
        return tourGuideProfileRepository.findById(id)
                .filter(p -> !p.isDeleted())
                .orElseThrow(() -> new BusinessException("PROFILE_NOT_FOUND", "Hồ sơ Hướng dẫn viên không tồn tại hoặc đã bị xóa"));
    }

    @Transactional(readOnly = true)
    public TourGuideStatsResponse getStats(Long tourGuideId) {
        TourGuideProfile profile = getProfileById(tourGuideId);
        List<GroupSession> allSessions = groupSessionRepository.findByTourGuideIdAndIsDeletedFalseOrderByCreatedAtDesc(tourGuideId);

        Instant now = Instant.now();
        long activeCount = allSessions.stream()
                .filter(s -> "ACTIVE".equalsIgnoreCase(s.getStatus()) && s.getActiveTo().isAfter(now))
                .count();

        long totalVisitors = allSessions.stream()
                .mapToLong(s -> s.getVisitorCount() != null ? s.getVisitorCount() : 0)
                .sum();

        return TourGuideStatsResponse.builder()
                .totalSessions(allSessions.size())
                .activeSessions(activeCount)
                .totalVisitorsServed(totalVisitors)
                .totalSalesGmv(profile.getTotalSalesGmv())
                .totalCommissionEarned(profile.getTotalCommissionEarned())
                .availableBalance(profile.getAvailableBalance())
                .pendingCommissionBalance(profile.getPendingCommissionBalance())
                .tier(profile.getTier())
                .commissionBonusRate(profile.getCommissionBonusRate())
                .build();
    }

    public TourGuideProfileResponse toResponse(TourGuideProfile profile) {
        User user = profile.getUser();
        return TourGuideProfileResponse.builder()
                .id(profile.getId())
                .userId(user != null ? user.getId() : null)
                .fullName(user != null ? user.getFullName() : null)
                .email(user != null ? user.getEmail() : null)
                .phone(user != null ? user.getPhone() : null)
                .avatarUrl(user != null ? user.getAvatarUrl() : null)
                .licenseNumber(profile.getLicenseNumber())
                .licenseType(profile.getLicenseType())
                .travelAgency(profile.getTravelAgency())
                .spokenLanguages(profile.getSpokenLanguages())
                .referralCode(profile.getReferralCode())
                .tier(profile.getTier())
                .commissionBonusRate(profile.getCommissionBonusRate())
                .totalSalesGmv(profile.getTotalSalesGmv())
                .totalCommissionEarned(profile.getTotalCommissionEarned())
                .availableBalance(profile.getAvailableBalance())
                .pendingCommissionBalance(profile.getPendingCommissionBalance())
                .status(profile.getStatus())
                .build();
    }

    private String generateUniqueReferralCode(String fullName) {
        String base = SlugUtils.toSlug(fullName).replace("-", "").toUpperCase(Locale.ROOT);
        if (base.length() > 6) {
            base = base.substring(0, 6);
        }
        Random random = new Random();
        for (int i = 0; i < 10; i++) {
            String candidate = "HDV-" + base + "-" + (1000 + random.nextInt(9000));
            if (!tourGuideProfileRepository.existsByReferralCodeAndIsDeletedFalse(candidate)) {
                return candidate;
            }
        }
        return "HDV-" + System.currentTimeMillis();
    }
}
