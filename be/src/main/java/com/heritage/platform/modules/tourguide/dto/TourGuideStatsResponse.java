package com.heritage.platform.modules.tourguide.dto;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TourGuideStatsResponse {
    private long totalSessions;
    private long activeSessions;
    private long totalVisitorsServed;
    private BigDecimal totalSalesGmv;
    private BigDecimal totalCommissionEarned;
    private BigDecimal availableBalance;
    private BigDecimal pendingCommissionBalance;
    private String tier;
    private BigDecimal commissionBonusRate;
}
