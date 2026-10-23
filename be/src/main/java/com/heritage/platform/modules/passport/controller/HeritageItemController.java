package com.heritage.platform.modules.passport.controller;

import com.heritage.platform.common.response.ApiResponse;
import com.heritage.platform.modules.passport.dto.CreateHeritageItemRequest;
import com.heritage.platform.modules.passport.dto.HeritageItemResponse;
import com.heritage.platform.modules.passport.service.HeritageItemService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/v1/heritage-items")
@RequiredArgsConstructor
public class HeritageItemController {

    private final HeritageItemService heritageItemService;

    /**
     * Tạo mới hiện vật di sản với mô hình 3D (.glb <= 50MB) và tọa độ địa lý PostGIS
     */
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<HeritageItemResponse>> createHeritageItem(
            @RequestParam("title") String title,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "materialType", required = false) String materialType,
            @RequestParam(value = "price", required = false) BigDecimal price,
            @RequestParam(value = "latitude", required = false) Double latitude,
            @RequestParam(value = "longitude", required = false) Double longitude,
            @RequestParam(value = "villageId", required = false) Long villageId,
            @RequestParam(value = "artisanId", required = false) Long artisanId,
            @RequestPart("file") MultipartFile file
    ) {
        CreateHeritageItemRequest request = CreateHeritageItemRequest.builder()
                .title(title)
                .description(description)
                .materialType(materialType)
                .price(price)
                .latitude(latitude)
                .longitude(longitude)
                .villageId(villageId)
                .artisanId(artisanId)
                .build();

        HeritageItemResponse response = heritageItemService.createHeritageItemWith3DModel(request, file);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(response, "Khởi tạo tác phẩm di sản và tải lên mô hình 3D thành công"));
    }

    /**
     * Lấy thông tin chi tiết hiện vật di sản kèm Pre-signed URL xem 3D
     */
    @GetMapping("/{id}")
    public ApiResponse<HeritageItemResponse> getHeritageItem(@PathVariable Long id) {
        HeritageItemResponse response = heritageItemService.getHeritageItemById(id);
        return ApiResponse.ok(response, "Lấy thông tin tác phẩm di sản thành công");
    }
}
