package com.heritage.platform.modules.tourguide.service;

import com.heritage.platform.common.exception.BusinessException;
import com.heritage.platform.modules.tourguide.dto.CreateGroupSessionRequest;
import com.heritage.platform.modules.tourguide.dto.GroupSessionPublicDto;
import com.heritage.platform.modules.tourguide.dto.GroupSessionResponse;
import com.heritage.platform.modules.tourguide.entity.GroupSession;
import com.heritage.platform.modules.tourguide.entity.TourGuideProfile;
import com.heritage.platform.modules.tourguide.repository.GroupSessionRepository;
import com.heritage.platform.modules.user.entity.User;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("TDD Unit Test: GroupSessionService")
class GroupSessionServiceUnitTest {

    @Mock
    private GroupSessionRepository groupSessionRepository;

    @Mock
    private TourGuideService tourGuideService;

    @InjectMocks
    private GroupSessionService groupSessionService;

    @Nested
    @DisplayName("Khởi tạo Phiên Dẫn Đoàn (Create Group Session)")
    class CreateGroupSessionTests {

        @Test
        @DisplayName("Thành công: Tạo phiên đoàn mới dưới 10 giây, sinh mã DOAN-... và đường dẫn QR")
        void shouldCreateGroupSessionSuccessfully() {
            // Arrange
            Long guideId = 1L;
            TourGuideProfile profile = TourGuideProfile.builder()
                    .id(guideId)
                    .referralCode("HDV-TUAN-1234")
                    .build();

            CreateGroupSessionRequest request = CreateGroupSessionRequest.builder()
                    .tourName("Đoàn khách Hàn Quốc khám phá Làng gốm Bát Tràng")
                    .visitorCount(20)
                    .targetLanguage("ko")
                    .activeHours(12)
                    .notes("Khách VIP đoàn HanaTour")
                    .build();

            when(tourGuideService.getProfileById(guideId)).thenReturn(profile);
            when(groupSessionRepository.existsByGroupCode(anyString())).thenReturn(false);
            when(groupSessionRepository.save(any(GroupSession.class))).thenAnswer(invocation -> {
                GroupSession s = invocation.getArgument(0);
                s.setId(100L);
                return s;
            });

            // Act
            GroupSession session = groupSessionService.createGroupSession(guideId, request);

            // Assert
            assertNotNull(session);
            assertEquals("Đoàn khách Hàn Quốc khám phá Làng gốm Bát Tràng", session.getTourName());
            assertEquals(20, session.getVisitorCount());
            assertEquals("ko", session.getTargetLanguage());
            assertEquals("Khách VIP đoàn HanaTour", session.getNotes());
            assertEquals("ACTIVE", session.getStatus());
            assertNotNull(session.getGroupCode());
            assertTrue(session.getGroupCode().startsWith("DOAN-"));
            assertEquals("/g/" + session.getGroupCode(), session.getQrCodeUrl());
            assertTrue(session.getActiveTo().isAfter(session.getActiveFrom()));

            verify(groupSessionRepository, times(1)).save(any(GroupSession.class));
        }
    }

    @Nested
    @DisplayName("Tra cứu Thông tin Phiên Đoàn & Public Landing")
    class QueryAndPublicLandingTests {

        @Test
        @DisplayName("Thành công: Lấy danh sách phiên đoàn đang hoạt động")
        void shouldGetActiveSessionsFilteringExpiredAndInactive() {
            Long guideId = 1L;
            Instant now = Instant.now();
            GroupSession s1 = GroupSession.builder().id(1L).status("ACTIVE").activeTo(now.plusSeconds(3600)).build();
            GroupSession s2 = GroupSession.builder().id(2L).status("ACTIVE").activeTo(now.plusSeconds(7200)).build();

            when(groupSessionRepository.findByTourGuideIdAndActiveToAfterAndIsDeletedFalseOrderByActiveFromDesc(eq(guideId), any(Instant.class)))
                    .thenReturn(List.of(s1, s2));

            List<GroupSession> activeSessions = groupSessionService.getActiveSessions(guideId);
            assertEquals(2, activeSessions.size());
        }

        @Test
        @DisplayName("Thành công: Lấy thông tin công khai của phiên đoàn khi khách quét QR")
        void shouldGetPublicSessionInfoWithCorrectStatusAndReferralCode() {
            String code = "DOAN-BATTRAN-20261030-001";
            Instant now = Instant.now();

            User user = User.builder().fullName("Nguyễn Minh Tuấn").build();
            TourGuideProfile guide = TourGuideProfile.builder()
                    .id(1L)
                    .user(user)
                    .referralCode("HDV-TUAN-8888")
                    .build();

            GroupSession session = GroupSession.builder()
                    .id(50L)
                    .tourGuide(guide)
                    .groupCode(code)
                    .tourName("Khám phá Gốm Bát Tràng")
                    .targetLanguage("fr")
                    .activeFrom(now.minusSeconds(1000))
                    .activeTo(now.plus(Duration.ofHours(5)))
                    .status("ACTIVE")
                    .notes("Lời chào mừng đoàn khách Pháp")
                    .build();

            when(groupSessionRepository.findByGroupCodeAndIsDeletedFalse(code)).thenReturn(Optional.of(session));

            GroupSessionPublicDto publicDto = groupSessionService.getPublicSessionInfo(code);

            assertNotNull(publicDto);
            assertEquals(code, publicDto.getGroupCode());
            assertEquals("Khám phá Gốm Bát Tràng", publicDto.getTourName());
            assertEquals("Nguyễn Minh Tuấn", publicDto.getGuideName());
            assertEquals("HDV-TUAN-8888", publicDto.getReferralCode());
            assertEquals("fr", publicDto.getTargetLanguage());
            assertTrue(publicDto.isActive());
        }

        @Test
        @DisplayName("Trường hợp phiên hết hạn: publicDto trả về active = false")
        void shouldReturnInactiveWhenSessionExpired() {
            String code = "DOAN-EXPIRED-999";
            Instant now = Instant.now();

            GroupSession session = GroupSession.builder()
                    .groupCode(code)
                    .tourName("Đoàn đã kết thúc")
                    .targetLanguage("en")
                    .activeFrom(now.minus(Duration.ofHours(10)))
                    .activeTo(now.minus(Duration.ofHours(1))) // Đã hết hạn
                    .status("ACTIVE")
                    .build();

            when(groupSessionRepository.findByGroupCodeAndIsDeletedFalse(code)).thenReturn(Optional.of(session));

            GroupSessionPublicDto publicDto = groupSessionService.getPublicSessionInfo(code);
            assertFalse(publicDto.isActive());
        }
    }

    @Nested
    @DisplayName("Đóng / Hoàn thành Phiên Đoàn (Complete Session)")
    class CompleteSessionTests {

        @Test
        @DisplayName("Thành công: HDV hoàn thành phiên đoàn của chính mình")
        void shouldCompleteSessionSuccessfullyWhenCalledByOwner() {
            Long guideId = 1L;
            Long sessionId = 10L;

            TourGuideProfile guide = TourGuideProfile.builder().id(guideId).build();
            GroupSession session = GroupSession.builder()
                    .id(sessionId)
                    .tourGuide(guide)
                    .groupCode("DOAN-01")
                    .status("ACTIVE")
                    .build();

            when(groupSessionRepository.findById(sessionId)).thenReturn(Optional.of(session));
            when(groupSessionRepository.save(any(GroupSession.class))).thenAnswer(invocation -> invocation.getArgument(0));

            GroupSession completed = groupSessionService.completeSession(guideId, sessionId);

            assertEquals("COMPLETED", completed.getStatus());
            verify(groupSessionRepository, times(1)).save(session);
        }

        @Test
        @DisplayName("Thất bại: Chặn HDV thao tác trên phiên đoàn của HDV khác")
        void shouldThrowAccessDeniedWhenCompletingSessionOfAnotherGuide() {
            Long myGuideId = 1L;
            Long anotherGuideId = 2L;
            Long sessionId = 10L;

            TourGuideProfile anotherGuide = TourGuideProfile.builder().id(anotherGuideId).build();
            GroupSession session = GroupSession.builder()
                    .id(sessionId)
                    .tourGuide(anotherGuide)
                    .status("ACTIVE")
                    .build();

            when(groupSessionRepository.findById(sessionId)).thenReturn(Optional.of(session));

            BusinessException ex = assertThrows(BusinessException.class, () ->
                    groupSessionService.completeSession(myGuideId, sessionId));

            assertEquals("ACCESS_DENIED", ex.getErrorCode());
            verify(groupSessionRepository, never()).save(any());
        }
    }
}
