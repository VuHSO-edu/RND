package com.heritage.platform.modules.passport.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HeritageItemResponse {
    private Long id;
    private String itemCode;
    private String title;
    private String description;
    private String materialType;
    private BigDecimal price;
    private String model3dUrl;
    private Long model3dFileSize;
    private Double latitude;
    private Double longitude;
    private Long villageId;
    private Long artisanId;
    private String status;
    private Instant createdAt;
}
