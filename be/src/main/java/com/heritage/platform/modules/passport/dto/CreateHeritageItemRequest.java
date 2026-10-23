package com.heritage.platform.modules.passport.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateHeritageItemRequest {
    private String title;
    private String description;
    private String materialType;
    private BigDecimal price;
    private Double latitude;
    private Double longitude;
    private Long villageId;
    private Long artisanId;
}
