package com.heritage.platform.modules.tourguide.repository;

import com.heritage.platform.modules.tourguide.entity.GroupSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Repository
public interface GroupSessionRepository extends JpaRepository<GroupSession, Long> {

    Optional<GroupSession> findByGroupCodeAndIsDeletedFalse(String groupCode);

    List<GroupSession> findByTourGuideIdAndIsDeletedFalseOrderByCreatedAtDesc(Long tourGuideId);

    List<GroupSession> findByTourGuideIdAndStatusAndIsDeletedFalseOrderByActiveFromDesc(Long tourGuideId, String status);

    List<GroupSession> findByTourGuideIdAndActiveToAfterAndIsDeletedFalseOrderByActiveFromDesc(Long tourGuideId, Instant now);

    boolean existsByGroupCode(String groupCode);
}
