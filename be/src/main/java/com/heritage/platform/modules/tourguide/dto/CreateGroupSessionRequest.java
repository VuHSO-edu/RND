package com.heritage.platform.modules.tourguide.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateGroupSessionRequest {

    @NotBlank(message = "Tên đoàn/chuyến đi không được để trống")
    private String tourName;

    @Min(value = 1, message = "Số lượng khách tối thiểu là 1")
    @Builder.Default
    private Integer visitorCount = 10;

    @Builder.Default
    private String targetLanguage = "en"; // vi, en, ko, ja, fr, zh

    @Builder.Default
    private Integer activeHours = 24; // Mặc định phiên hoạt động trong 24 giờ

    private String notes;
}
