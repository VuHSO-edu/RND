package com.heritage.platform.modules.product.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuickSubmitProductRequest {

    @NotBlank(message = "Tên tác phẩm không được để trống")
    private String name;

    @NotNull(message = "Danh mục ngành nghề không được để trống")
    private Integer categoryId;

    private String materialInfo;

    @NotNull(message = "Giá bán không được để trống")
    @DecimalMin(value = "1000", message = "Giá tác phẩm phải lớn hơn hoặc bằng 1,000 VND")
    private BigDecimal price;

    private String artisanStory; // Văn bản bóc băng từ giọng nói

    private String artisanVoiceAudioUrl; // Đường dẫn file thu âm gốc trên MinIO

    @NotBlank(message = "Ảnh hiện vật không được để trống")
    private String imageUrl;

    private Double latitude;

    private Double longitude;
}
