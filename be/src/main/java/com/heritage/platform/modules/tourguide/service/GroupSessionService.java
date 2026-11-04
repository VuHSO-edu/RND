package com.heritage.platform.modules.tourguide.service;

import com.heritage.platform.common.exception.BusinessException;
import com.heritage.platform.common.util.SlugUtils;
import com.heritage.platform.modules.tourguide.dto.CreateGroupSessionRequest;
import com.heritage.platform.modules.tourguide.dto.GroupSessionPublicDto;
import com.heritage.platform.modules.tourguide.dto.GroupSessionResponse;
import com.heritage.platform.modules.tourguide.entity.GroupSession;
import com.heritage.platform.modules.tourguide.entity.TourGuideProfile;
import com.heritage.platform.modules.tourguide.repository.GroupSessionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.Random;

@Slf4j
@Service
@RequiredArgsConstructor
public class GroupSessionService {

    private final GroupSessionRepository groupSessionRepository;
    private final TourGuideService tourGuideService;

    @Transactional
    public GroupSession createGroupSession(Long tourGuideId, CreateGroupSessionRequest request) {
        TourGuideProfile profile = tourGuideService.getProfileById(tourGuideId);

        String groupCode = generateUniqueGroupCode(request.getTourName());
        Instant now = Instant.now();
        int activeHours = request.getActiveHours() != null && request.getActiveHours() > 0 ? request.getActiveHours() : 24;
        Instant activeTo = now.plus(Duration.ofHours(activeHours));

        String qrCodeUrl = "/g/" + groupCode;

        GroupSession session = GroupSession.builder()
                .tourGuide(profile)
                .groupCode(groupCode)
                .tourName(request.getTourName().trim())
                .visitorCount(request.getVisitorCount() != null ? request.getVisitorCount() : 1)
                .targetLanguage(request.getTargetLanguage() != null ? request.getTargetLanguage().trim().toLowerCase(Locale.ROOT) : "en")
                .activeFrom(now)
                .activeTo(activeTo)
                .notes(request.getNotes() != null ? request.getNotes().trim() : null)
                .qrCodeUrl(qrCodeUrl)
                .status("ACTIVE")
                .build();

        log.info("[GROUP_SESSION] Tạo phiên đoàn mới: guideId={}, groupCode={}, visitors={}",
                tourGuideId, groupCode, session.getVisitorCount());
        return groupSessionRepository.save(session);
    }

    @Transactional(readOnly = true)
    public List<GroupSession> getActiveSessions(Long tourGuideId) {
        Instant now = Instant.now();
        return groupSessionRepository.findByTourGuideIdAndActiveToAfterAndIsDeletedFalseOrderByActiveFromDesc(tourGuideId, now)
                .stream()
                .filter(s -> "ACTIVE".equalsIgnoreCase(s.getStatus()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<GroupSession> getAllSessions(Long tourGuideId) {
        return groupSessionRepository.findByTourGuideIdAndIsDeletedFalseOrderByCreatedAtDesc(tourGuideId);
    }

    @Transactional(readOnly = true)
    public GroupSession getSessionByCode(String groupCode) {
        return groupSessionRepository.findByGroupCodeAndIsDeletedFalse(groupCode.trim())
                .orElseThrow(() -> new BusinessException("SESSION_NOT_FOUND", "Mã phiên đoàn '" + groupCode + "' không tồn tại hoặc đã hết hạn"));
    }

    @Transactional(readOnly = true)
    public GroupSessionPublicDto getPublicSessionInfo(String groupCode) {
        GroupSession session = getSessionByCode(groupCode);
        Instant now = Instant.now();
        boolean isActive = "ACTIVE".equalsIgnoreCase(session.getStatus()) && session.getActiveTo().isAfter(now);

        String guideName = null;
        String referralCode = null;
        if (session.getTourGuide() != null) {
            referralCode = session.getTourGuide().getReferralCode();
            if (session.getTourGuide().getUser() != null) {
                guideName = session.getTourGuide().getUser().getFullName();
            }
        }

        return GroupSessionPublicDto.builder()
                .groupCode(session.getGroupCode())
                .tourName(session.getTourName())
                .guideName(guideName)
                .targetLanguage(session.getTargetLanguage())
                .activeTo(session.getActiveTo())
                .active(isActive)
                .referralCode(referralCode)
                .notes(session.getNotes())
                .build();
    }

    @Transactional
    public GroupSession completeSession(Long tourGuideId, Long sessionId) {
        GroupSession session = groupSessionRepository.findById(sessionId)
                .filter(s -> !s.isDeleted())
                .orElseThrow(() -> new BusinessException("SESSION_NOT_FOUND", "Phiên đoàn không tồn tại"));

        if (!session.getTourGuide().getId().equals(tourGuideId)) {
            throw new BusinessException("ACCESS_DENIED", "Bạn không có quyền thao tác trên phiên đoàn của người khác");
        }

        session.setStatus("COMPLETED");
        log.info("[GROUP_SESSION] Hoàn thành phiên đoàn: sessionId={}, groupCode={}", sessionId, session.getGroupCode());
        return groupSessionRepository.save(session);
    }

    public GroupSessionResponse toResponse(GroupSession session) {
        Long guideId = null;
        String guideName = null;
        if (session.getTourGuide() != null) {
            guideId = session.getTourGuide().getId();
            if (session.getTourGuide().getUser() != null) {
                guideName = session.getTourGuide().getUser().getFullName();
            }
        }

        return GroupSessionResponse.builder()
                .id(session.getId())
                .tourGuideId(guideId)
                .tourGuideName(guideName)
                .groupCode(session.getGroupCode())
                .tourName(session.getTourName())
                .visitorCount(session.getVisitorCount())
                .targetLanguage(session.getTargetLanguage())
                .activeFrom(session.getActiveFrom())
                .activeTo(session.getActiveTo())
                .qrCodeUrl(session.getQrCodeUrl())
                .status(session.getStatus())
                .notes(session.getNotes())
                .createdAt(session.getCreatedAt())
                .build();
    }

    private String generateUniqueGroupCode(String tourName) {
        String base = SlugUtils.toSlug(tourName).replace("-", "").toUpperCase(Locale.ROOT);
        if (base.length() > 6) {
            base = base.substring(0, 6);
        }
        String dateStr = DateTimeFormatter.ofPattern("yyyyMMdd").format(LocalDate.now());
        Random random = new Random();

        for (int i = 0; i < 10; i++) {
            String candidate = String.format("DOAN-%s-%s-%03d", base, dateStr, random.nextInt(1000));
            if (!groupSessionRepository.existsByGroupCode(candidate)) {
                return candidate;
            }
        }
        return "DOAN-" + dateStr + "-" + System.currentTimeMillis() % 10000;
    }
}
