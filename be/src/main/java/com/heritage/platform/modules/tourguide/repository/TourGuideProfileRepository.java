package com.heritage.platform.modules.tourguide.repository;

import com.heritage.platform.modules.tourguide.entity.TourGuideProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TourGuideProfileRepository extends JpaRepository<TourGuideProfile, Long> {

    Optional<TourGuideProfile> findByUserIdAndIsDeletedFalse(Long userId);

    Optional<TourGuideProfile> findByReferralCodeAndIsDeletedFalse(String referralCode);

    boolean existsByLicenseNumberAndIsDeletedFalse(String licenseNumber);

    boolean existsByReferralCodeAndIsDeletedFalse(String referralCode);
}
