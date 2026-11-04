package com.heritage.platform.modules.tourguide.service;

import com.heritage.platform.common.exception.BusinessException;
import com.heritage.platform.modules.tourguide.dto.CreateTourGuideRequest;
import com.heritage.platform.modules.tourguide.dto.TourGuideProfileResponse;
import com.heritage.platform.modules.tourguide.dto.TourGuideStatsResponse;
import com.heritage.platform.modules.tourguide.entity.GroupSession;
import com.heritage.platform.modules.tourguide.entity.TourGuideProfile;
import com.heritage.platform.modules.tourguide.repository.GroupSessionRepository;
import com.heritage.platform.modules.tourguide.repository.TourGuideProfileRepository;
import com.heritage.platform.modules.user.entity.User;
import com.heritage.platform.modules.user.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("TDD Unit Test: TourGuideService")
class TourGuideServiceUnitTest {

    @Mock
    private TourGuideProfileRepository tourGuideProfileRepository;

    @Mock
    private GroupSessionRepository groupSessionRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private TourGuideService tourGuideService;

    @Nested
    @DisplayName("Đăng ký & Khởi tạo Hồ sơ Hướng dẫn viên (Create Tour Guide Profile)")
    class CreateProfileTests {

        @Test
        @DisplayName("Thành công: Đăng ký hồ sơ HDV mới, tự sinh referralCode và cập nhật role ROLE_TOUR_GUIDE")
        void shouldCreateProfileSuccessfullyWithGeneratedReferralCode() {
            // Arrange
            Long userId = 10L;
            User user = User.builder()
                    .id(userId)
                    .fullName("Nguyễn Minh Tuấn")
                    .email("minhtuan.guide@heritage.vn")
                    .role("ROLE_CUSTOMER")
                    .build();

            CreateTourGuideRequest request = CreateTourGuideRequest.builder()
                    .licenseNumber("HDV-INT-2026-999")
                    .licenseType("INTERNATIONAL")
                    .travelAgency("Saigontourist")
                    .spokenLanguages("vi,en,fr")
                    .build();

            when(userRepository.findById(userId)).thenReturn(Optional.of(user));
            when(tourGuideProfileRepository.findByUserIdAndIsDeletedFalse(userId)).thenReturn(Optional.empty());
            when(tourGuideProfileRepository.existsByLicenseNumberAndIsDeletedFalse("HDV-INT-2026-999")).thenReturn(false);
            when(tourGuideProfileRepository.save(any(TourGuideProfile.class))).thenAnswer(invocation -> {
                TourGuideProfile p = invocation.getArgument(0);
                p.setId(1L);
                return p;
            });

            // Act
            TourGuideProfile profile = tourGuideService.createTourGuideProfile(userId, request);

            // Assert
            assertNotNull(profile);
            assertEquals("HDV-INT-2026-999", profile.getLicenseNumber());
            assertEquals("INTERNATIONAL", profile.getLicenseType());
            assertEquals("Saigontourist", profile.getTravelAgency());
            assertEquals("vi,en,fr", profile.getSpokenLanguages());
            assertEquals("BRONZE", profile.getTier());
            assertEquals("ACTIVE", profile.getStatus());
            assertNotNull(profile.getReferralCode());
            assertTrue(profile.getReferralCode().startsWith("HDV-"));

            // Verify user role updated
            assertEquals("ROLE_TOUR_GUIDE", user.getRole());
            verify(userRepository, times(1)).save(user);
            verify(tourGuideProfileRepository, times(1)).save(any(TourGuideProfile.class));
        }

        @Test
        @DisplayName("Thất bại: Báo lỗi khi không tìm thấy tài khoản User")
        void shouldThrowExceptionWhenUserNotFound() {
            Long userId = 999L;
            CreateTourGuideRequest request = CreateTourGuideRequest.builder()
                    .licenseNumber("HDV-DOM-001")
                    .build();

            when(userRepository.findById(userId)).thenReturn(Optional.empty());

            BusinessException ex = assertThrows(BusinessException.class, () ->
                    tourGuideService.createTourGuideProfile(userId, request));

            assertEquals("USER_NOT_FOUND", ex.getErrorCode());
            verify(tourGuideProfileRepository, never()).save(any());
        }

        @Test
        @DisplayName("Thất bại: Báo lỗi khi tài khoản đã có hồ sơ HDV")
        void shouldThrowExceptionWhenProfileAlreadyExists() {
            Long userId = 10L;
            User user = User.builder().id(userId).fullName("Test").build();
            TourGuideProfile existing = TourGuideProfile.builder().id(1L).build();

            when(userRepository.findById(userId)).thenReturn(Optional.of(user));
            when(tourGuideProfileRepository.findByUserIdAndIsDeletedFalse(userId)).thenReturn(Optional.of(existing));

            CreateTourGuideRequest request = CreateTourGuideRequest.builder().licenseNumber("HDV-01").build();

            BusinessException ex = assertThrows(BusinessException.class, () ->
                    tourGuideService.createTourGuideProfile(userId, request));

            assertEquals("DUPLICATE_PROFILE", ex.getErrorCode());
        }

        @Test
        @DisplayName("Thất bại: Báo lỗi khi số thẻ HDV đã tồn tại trên hệ thống")
        void shouldThrowExceptionWhenLicenseNumberDuplicated() {
            Long userId = 10L;
            User user = User.builder().id(userId).fullName("Test").build();

            when(userRepository.findById(userId)).thenReturn(Optional.of(user));
            when(tourGuideProfileRepository.findByUserIdAndIsDeletedFalse(userId)).thenReturn(Optional.empty());
            when(tourGuideProfileRepository.existsByLicenseNumberAndIsDeletedFalse("HDV-DUP-01")).thenReturn(true);

            CreateTourGuideRequest request = CreateTourGuideRequest.builder().licenseNumber("HDV-DUP-01").build();

            BusinessException ex = assertThrows(BusinessException.class, () ->
                    tourGuideService.createTourGuideProfile(userId, request));

            assertEquals("DUPLICATE_LICENSE", ex.getErrorCode());
        }

        @Test
        @DisplayName("Thất bại: Báo lỗi khi mã referral tuỳ chọn bị trùng")
        void shouldThrowExceptionWhenCustomReferralCodeDuplicated() {
            Long userId = 10L;
            User user = User.builder().id(userId).fullName("Test").build();

            when(userRepository.findById(userId)).thenReturn(Optional.of(user));
            when(tourGuideProfileRepository.findByUserIdAndIsDeletedFalse(userId)).thenReturn(Optional.empty());
            when(tourGuideProfileRepository.existsByLicenseNumberAndIsDeletedFalse("HDV-01")).thenReturn(false);
            when(tourGuideProfileRepository.existsByReferralCodeAndIsDeletedFalse("MY_CUSTOM_CODE")).thenReturn(true);

            CreateTourGuideRequest request = CreateTourGuideRequest.builder()
                    .licenseNumber("HDV-01")
                    .referralCode("MY_CUSTOM_CODE")
                    .build();

            BusinessException ex = assertThrows(BusinessException.class, () ->
                    tourGuideService.createTourGuideProfile(userId, request));

            assertEquals("DUPLICATE_REF_CODE", ex.getErrorCode());
        }
    }

    @Nested
    @DisplayName("Tra cứu Hồ sơ & Thống kê Hoạt động HDV")
    class QueryAndStatsTests {

        @Test
        @DisplayName("Thành công: Tra cứu hồ sơ HDV theo userId")
        void shouldGetProfileByUserIdSuccessfully() {
            Long userId = 10L;
            TourGuideProfile profile = TourGuideProfile.builder().id(1L).licenseNumber("HDV-01").build();
            when(tourGuideProfileRepository.findByUserIdAndIsDeletedFalse(userId)).thenReturn(Optional.of(profile));

            TourGuideProfile result = tourGuideService.getProfileByUserId(userId);
            assertNotNull(result);
            assertEquals("HDV-01", result.getLicenseNumber());
        }

        @Test
        @DisplayName("Thành công: Tính toán thống kê hoạt động chính xác")
        void shouldCalculateTourGuideStatsCorrectly() {
            Long guideId = 1L;
            TourGuideProfile profile = TourGuideProfile.builder()
                    .id(guideId)
                    .tier("SILVER")
                    .commissionBonusRate(new BigDecimal("0.0200"))
                    .totalSalesGmv(new BigDecimal("50000000.00"))
                    .totalCommissionEarned(new BigDecimal("6000000.00"))
                    .availableBalance(new BigDecimal("4000000.00"))
                    .pendingCommissionBalance(new BigDecimal("2000000.00"))
                    .build();

            Instant now = Instant.now();
            GroupSession activeSession = GroupSession.builder()
                    .id(101L)
                    .visitorCount(15)
                    .status("ACTIVE")
                    .activeTo(now.plus(Duration.ofHours(5)))
                    .build();

            GroupSession expiredSession = GroupSession.builder()
                    .id(102L)
                    .visitorCount(25)
                    .status("COMPLETED")
                    .activeTo(now.minus(Duration.ofHours(2)))
                    .build();

            when(tourGuideProfileRepository.findById(guideId)).thenReturn(Optional.of(profile));
            when(groupSessionRepository.findByTourGuideIdAndIsDeletedFalseOrderByCreatedAtDesc(guideId))
                    .thenReturn(List.of(activeSession, expiredSession));

            TourGuideStatsResponse stats = tourGuideService.getStats(guideId);

            assertNotNull(stats);
            assertEquals(2, stats.getTotalSessions());
            assertEquals(1, stats.getActiveSessions());
            assertEquals(40, stats.getTotalVisitorsServed());
            assertEquals(new BigDecimal("50000000.00"), stats.getTotalSalesGmv());
            assertEquals(new BigDecimal("6000000.00"), stats.getTotalCommissionEarned());
            assertEquals(new BigDecimal("4000000.00"), stats.getAvailableBalance());
            assertEquals("SILVER", stats.getTier());
            assertEquals(new BigDecimal("0.0200"), stats.getCommissionBonusRate());
        }
    }
}
