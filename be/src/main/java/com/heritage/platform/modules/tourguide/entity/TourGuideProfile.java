package com.heritage.platform.modules.tourguide.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.heritage.platform.common.entity.BaseEntity;
import com.heritage.platform.modules.user.entity.User;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "tour_guide_profiles")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TourGuideProfile extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "passwordHash"})
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", unique = true, nullable = false)
    private User user;

    @Column(name = "license_number", nullable = false, unique = true, length = 50)
    private String licenseNumber;

    @Column(name = "license_type", nullable = false, length = 30)
    @Builder.Default
    private String licenseType = "DOMESTIC"; // DOMESTIC, INTERNATIONAL

    @Column(name = "travel_agency", length = 255)
    private String travelAgency;

    @Column(name = "spoken_languages", nullable = false, length = 255)
    @Builder.Default
    private String spokenLanguages = "vi,en";

    @Column(name = "referral_code", nullable = false, unique = true, length = 50)
    private String referralCode;

    @Column(nullable = false, length = 30)
    @Builder.Default
    private String tier = "BRONZE"; // BRONZE, SILVER, GOLD, HERITAGE_AMBASSADOR

    @Column(name = "commission_bonus_rate", nullable = false, precision = 5, scale = 4)
    @Builder.Default
    private BigDecimal commissionBonusRate = BigDecimal.ZERO;

    @Column(name = "total_sales_gmv", nullable = false, precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal totalSalesGmv = BigDecimal.ZERO;

    @Column(name = "total_commission_earned", nullable = false, precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal totalCommissionEarned = BigDecimal.ZERO;

    @Column(name = "available_balance", nullable = false, precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal availableBalance = BigDecimal.ZERO;

    @Column(name = "pending_commission_balance", nullable = false, precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal pendingCommissionBalance = BigDecimal.ZERO;

    @Column(nullable = false, length = 30)
    @Builder.Default
    private String status = "ACTIVE"; // ACTIVE, PENDING_VERIFICATION, SUSPENDED

    @Version
    @Column(name = "version")
    @Builder.Default
    private Long version = 0L;
}
