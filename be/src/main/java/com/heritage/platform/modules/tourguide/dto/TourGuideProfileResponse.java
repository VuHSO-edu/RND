package com.heritage.platform.modules.tourguide.dto;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TourGuideProfileResponse {
    private Long id;
    private Long userId;
    private String fullName;
    private String email;
    private String phone;
    private String avatarUrl;
    private String licenseNumber;
    private String licenseType;
    private String travelAgency;
    private String spokenLanguages;
    private String referralCode;
    private String tier;
    private BigDecimal commissionBonusRate;
    private BigDecimal totalSalesGmv;
    private BigDecimal totalCommissionEarned;
    private BigDecimal availableBalance;
    private BigDecimal pendingCommissionBalance;
    private String status;
}
