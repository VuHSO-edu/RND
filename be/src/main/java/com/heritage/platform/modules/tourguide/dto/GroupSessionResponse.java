package com.heritage.platform.modules.tourguide.dto;

import lombok.*;

import java.time.Instant;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GroupSessionResponse {
    private Long id;
    private Long tourGuideId;
    private String tourGuideName;
    private String groupCode;
    private String tourName;
    private Integer visitorCount;
    private String targetLanguage;
    private Instant activeFrom;
    private Instant activeTo;
    private String qrCodeUrl;
    private String status;
    private String notes;
    private Instant createdAt;
}
