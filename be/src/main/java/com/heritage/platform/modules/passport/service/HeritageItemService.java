package com.heritage.platform.modules.passport.service;

import com.heritage.platform.common.exception.BusinessException;
import com.heritage.platform.modules.passport.dto.CreateHeritageItemRequest;
import com.heritage.platform.modules.passport.dto.HeritageItemResponse;
import com.heritage.platform.modules.passport.entity.HeritageItem;
import com.heritage.platform.modules.passport.repository.HeritageItemRepository;
import io.minio.GetPresignedObjectUrlArgs;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import io.minio.http.Method;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.locationtech.jts.geom.PrecisionModel;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class HeritageItemService {

    public static final String TARGET_BUCKET = "heritage-models";
    public static final long MAX_FILE_SIZE_50MB = 50 * 1024 * 1024L; // 50MB
    public static final int PRESIGNED_EXPIRY_MINUTES = 60; // 60 phút hiệu lực

    private final HeritageItemRepository heritageItemRepository;
    private final MinioClient minioClient;

    private final GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);

    @Transactional
    public HeritageItemResponse createHeritageItemWith3DModel(CreateHeritageItemRequest request, MultipartFile file) {
        // 1. Kiểm tra validation tọa độ PostGIS WGS84
        validateCoordinates(request.getLatitude(), request.getLongitude());

        // 2. Kiểm tra validation file 3D (.glb <= 50MB)
        validate3DFile(file);

        // 3. Upload file 3D lên MinIO bucket 'heritage-models'
        String objectKey = uploadToMinio(file);

        // 4. Sinh Presigned URL an toàn (hoặc fallback sang public URL nếu presigned lỗi)
        String model3dUrl = generatePresignedUrl(objectKey);

        // 5. Tạo Geometry Point PostGIS WGS84
        Point locationPoint = null;
        if (request.getLongitude() != null && request.getLatitude() != null) {
            locationPoint = geometryFactory.createPoint(new Coordinate(request.getLongitude(), request.getLatitude()));
        }

        // 6. Lưu Metadata vào Database
        String itemCode = "ITEM-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        HeritageItem item = HeritageItem.builder()
                .itemCode(itemCode)
                .title(request.getTitle())
                .description(request.getDescription())
                .materialType(request.getMaterialType())
                .price(request.getPrice())
                .model3dUrl(model3dUrl)
                .model3dFileSize(file.getSize())
                .villageId(request.getVillageId())
                .artisanId(request.getArtisanId())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .location(locationPoint)
                .status("PUBLISHED")
                .build();

        HeritageItem savedItem = heritageItemRepository.save(item);

        return mapToResponse(savedItem);
    }

    @Transactional(readOnly = true)
    public HeritageItemResponse getHeritageItemById(Long id) {
        HeritageItem item = heritageItemRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Không tìm thấy tác phẩm di sản với ID: " + id));

        HeritageItemResponse res = mapToResponse(item);
        // Refresh presigned URL khi truy vấn
        if (item.getModel3dUrl() != null && item.getModel3dUrl().contains(TARGET_BUCKET)) {
            String objectKey = extractObjectKey(item.getModel3dUrl());
            if (objectKey != null) {
                res.setModel3dUrl(generatePresignedUrl(objectKey));
            }
        }
        return res;
    }

    public String generatePresignedUrl(String objectKey) {
        try {
            return minioClient.getPresignedObjectUrl(
                    GetPresignedObjectUrlArgs.builder()
                            .method(Method.GET)
                            .bucket(TARGET_BUCKET)
                            .object(objectKey)
                            .expiry(PRESIGNED_EXPIRY_MINUTES, TimeUnit.MINUTES)
                            .build()
            );
        } catch (Exception e) {
            log.warn("[MINIO] Không thể tạo presigned URL, sử dụng đường dẫn trực tiếp: {}", e.getMessage());
            return "http://localhost:9000/" + TARGET_BUCKET + "/" + objectKey;
        }
    }

    private void validateCoordinates(Double latitude, Double longitude) {
        if (latitude != null && (latitude < -90.0 || latitude > 90.0)) {
            throw new BusinessException("Vĩ độ không hợp lệ! Vĩ độ bắt buộc nằm trong khoảng [-90..90]");
        }
        if (longitude != null && (longitude < -180.0 || longitude > 180.0)) {
            throw new BusinessException("Kinh độ không hợp lệ! Kinh độ bắt buộc nằm trong khoảng [-180..180]");
        }
    }

    private void validate3DFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("Tệp mô hình 3D không được để trống!");
        }

        // Giới hạn dung lượng 50MB
        if (file.getSize() > MAX_FILE_SIZE_50MB) {
            throw new BusinessException("Dung lượng tệp mô hình 3D (" + (file.getSize() / 1024 / 1024) + "MB) vượt quá giới hạn 50MB!");
        }

        // Kiểm tra phần mở rộng file .glb
        String filename = file.getOriginalFilename();
        if (filename == null || !filename.toLowerCase().endsWith(".glb")) {
            throw new BusinessException("Chỉ chấp nhận định dạng mô hình 3D .glb!");
        }
    }

    private String uploadToMinio(MultipartFile file) {
        String originalName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "model.glb";
        String objectKey = "models-3d/" + UUID.randomUUID().toString().substring(0, 8) + "-" + originalName;

        try (InputStream inputStream = file.getInputStream()) {
            minioClient.putObject(
                    PutObjectArgs.builder()
                            .bucket(TARGET_BUCKET)
                            .object(objectKey)
                            .stream(inputStream, file.getSize(), -1)
                            .contentType("model/gltf-binary")
                            .build()
            );
            log.info("[MINIO] Đã upload thành công model 3D vào bucket '{}': {}", TARGET_BUCKET, objectKey);
            return objectKey;
        } catch (Exception e) {
            log.error("[MINIO] Lỗi khi upload model 3D lên MinIO: {}", e.getMessage(), e);
            throw new BusinessException("Không thể tải tệp 3D lên hệ thống lưu trữ MinIO: " + e.getMessage());
        }
    }

    private String extractObjectKey(String url) {
        if (url == null) return null;
        int idx = url.indexOf(TARGET_BUCKET + "/");
        if (idx != -1) {
            String sub = url.substring(idx + TARGET_BUCKET.length() + 1);
            if (sub.contains("?")) {
                sub = sub.substring(0, sub.indexOf("?"));
            }
            return sub;
        }
        return null;
    }

    private HeritageItemResponse mapToResponse(HeritageItem item) {
        return HeritageItemResponse.builder()
                .id(item.getId())
                .itemCode(item.getItemCode())
                .title(item.getTitle())
                .description(item.getDescription())
                .materialType(item.getMaterialType())
                .price(item.getPrice())
                .model3dUrl(item.getModel3dUrl())
                .model3dFileSize(item.getModel3dFileSize())
                .latitude(item.getLatitude())
                .longitude(item.getLongitude())
                .villageId(item.getVillageId())
                .artisanId(item.getArtisanId())
                .status(item.getStatus())
                .createdAt(item.getCreatedAt())
                .build();
    }
}
