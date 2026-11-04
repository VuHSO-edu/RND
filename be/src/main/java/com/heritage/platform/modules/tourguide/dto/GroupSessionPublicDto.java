package com.heritage.platform.modules.tourguide.dto;

import lombok.*;

import java.time.Instant;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GroupSessionPublicDto {
    private String groupCode;
    private String tourName;
    private String guideName;
    private String targetLanguage;
    private Instant activeTo;
    private boolean active;
    private String referralCode;
    private String notes;
}
