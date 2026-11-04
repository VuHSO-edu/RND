package com.heritage.platform.modules.tourguide.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateTourGuideRequest {

    @NotBlank(message = "Số thẻ Hướng dẫn viên không được để trống")
    private String licenseNumber;

    @Builder.Default
    private String licenseType = "DOMESTIC"; // DOMESTIC, INTERNATIONAL

    private String travelAgency;

    @Builder.Default
    private String spokenLanguages = "vi,en";

    private String referralCode;
}
