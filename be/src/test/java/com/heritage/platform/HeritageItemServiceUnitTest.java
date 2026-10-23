package com.heritage.platform.modules.passport.service;

import com.heritage.platform.common.exception.BusinessException;
import com.heritage.platform.modules.passport.dto.CreateHeritageItemRequest;
import com.heritage.platform.modules.passport.dto.HeritageItemResponse;
import com.heritage.platform.modules.passport.entity.HeritageItem;
import com.heritage.platform.modules.passport.repository.HeritageItemRepository;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.locationtech.jts.geom.PrecisionModel;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;

import java.math.BigDecimal;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("TDD Unit Test: HeritageItemService")
class HeritageItemServiceUnitTest {

    @Mock
    private HeritageItemRepository heritageItemRepository;

    @Mock
    private MinioClient minioClient;

    @InjectMocks
    private HeritageItemService heritageItemService;

    private static final String TARGET_BUCKET = "heritage-models";
    private static final long MAX_FILE_SIZE = 50 * 1024 * 1024L; // 50MB

    private final GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);

    @Nested
    @DisplayName("Upload Model 3D (.glb) & Lưu Metadata Tọa độ PostGIS")
    class UploadAndSaveTests {

        @Test
        @DisplayName("Thành công: Upload file .glb < 50MB lên bucket 'heritage-models' và lưu metadata PostGIS Point(lng, lat)")
        void shouldUploadGlbAndSaveItemWithPostGisCoordinatesSuccessfully() throws Exception {
            // Arrange
            byte[] validGlbBytes = new byte[]{'g', 'l', 'T', 'F', 0x02, 0, 0, 0, 20, 0, 0, 0};
            MockMultipartFile glbFile = new MockMultipartFile(
                    "file",
                    "bat_trang_vase.glb",
                    "model/gltf-binary",
                    validGlbBytes
            );

            Double longitude = 105.9125;
            Double latitude = 20.9781;
            Point expectedPoint = geometryFactory.createPoint(new Coordinate(longitude, latitude));

            CreateHeritageItemRequest request = CreateHeritageItemRequest.builder()
                    .title("Bình Hút Lộc Men Rạn Cổ Bát Tràng")
                    .description("Tác phẩm chế tác thủ công độc bản bởi Nghệ nhân")
                    .materialType("CERAMIC")
                    .price(new BigDecimal("12500000.00"))
                    .longitude(longitude)
                    .latitude(latitude)
                    .villageId(1L)
                    .artisanId(1L)
                    .build();

            HeritageItem savedEntity = HeritageItem.builder()
                    .id(100L)
                    .itemCode("ITEM-" + UUID.randomUUID())
                    .title(request.getTitle())
                    .description(request.getDescription())
                    .materialType(request.getMaterialType())
                    .price(request.getPrice())
                    .model3dUrl("http://localhost:9000/" + TARGET_BUCKET + "/models-3d/bat_trang_vase.glb")
                    .model3dFileSize((long) validGlbBytes.length)
                    .location(expectedPoint)
                    .latitude(latitude)
                    .longitude(longitude)
                    .status("PUBLISHED")
                    .build();

            when(heritageItemRepository.save(any(HeritageItem.class))).thenReturn(savedEntity);

            // Act
            HeritageItemResponse response = heritageItemService.createHeritageItemWith3DModel(request, glbFile);

            // Assert
            assertNotNull(response);
            assertEquals("Bình Hút Lộc Men Rạn Cổ Bát Tràng", response.getTitle());
            assertEquals("CERAMIC", response.getMaterialType());
            assertEquals(longitude, response.getLongitude());
            assertEquals(latitude, response.getLatitude());
            assertTrue(response.getModel3dUrl().contains(TARGET_BUCKET));

            // Verify MinIO upload call targetting 'heritage-models'
            ArgumentCaptor<PutObjectArgs> putObjectArgsCaptor = ArgumentCaptor.forClass(PutObjectArgs.class);
            verify(minioClient, times(1)).putObject(putObjectArgsCaptor.capture());
            PutObjectArgs putArgs = putObjectArgsCaptor.getValue();
            assertEquals(TARGET_BUCKET, putArgs.bucket());

            // Verify Repository saved entity with PostGIS Point(lng, lat)
            ArgumentCaptor<HeritageItem> entityCaptor = ArgumentCaptor.forClass(HeritageItem.class);
            verify(heritageItemRepository, times(1)).save(entityCaptor.capture());
            HeritageItem captured = entityCaptor.getValue();
            assertNotNull(captured.getLocation());
            assertEquals(longitude, captured.getLocation().getX());
            assertEquals(latitude, captured.getLocation().getY());
            assertEquals(4326, captured.getLocation().getSRID());
        }
    }

    @Nested
    @DisplayName("Ràng buộc Dung lượng & Định dạng File 3D")
    class ValidationConstraintsTests {

        @Test
        @DisplayName("Thất bại: Throw exception khi dung lượng file vượt quá 50MB")
        void shouldThrowExceptionWhenFileSizeExceeds50MB() throws Exception {
            // Arrange
            byte[] oversizedBytes = new byte[(int) (MAX_FILE_SIZE + 1)];
            oversizedBytes[0] = 'g';
            oversizedBytes[1] = 'l';
            oversizedBytes[2] = 'T';
            oversizedBytes[3] = 'F';

            MockMultipartFile oversizedFile = new MockMultipartFile(
                    "file",
                    "giant_ceramic_tower.glb",
                    "model/gltf-binary",
                    oversizedBytes
            );

            CreateHeritageItemRequest request = CreateHeritageItemRequest.builder()
                    .title("Tháp gốm đại hoàng gia")
                    .longitude(105.9125)
                    .latitude(20.9781)
                    .build();

            // Act & Assert
            BusinessException exception = assertThrows(BusinessException.class, () ->
                    heritageItemService.createHeritageItemWith3DModel(request, oversizedFile)
            );

            assertTrue(exception.getMessage().contains("50MB"));
            verify(minioClient, never()).putObject(any(PutObjectArgs.class));
            verify(heritageItemRepository, never()).save(any(HeritageItem.class));
        }

        @Test
        @DisplayName("Thất bại: Throw exception khi định dạng file không phải .glb")
        void shouldThrowExceptionWhenFileIsNotGlbExtension() throws Exception {
            // Arrange
            MockMultipartFile invalidExtFile = new MockMultipartFile(
                    "file",
                    "pottery.obj",
                    "application/octet-stream",
                    new byte[]{1, 2, 3, 4}
            );

            CreateHeritageItemRequest request = CreateHeritageItemRequest.builder()
                    .title("Tượng cổ")
                    .longitude(105.9125)
                    .latitude(20.9781)
                    .build();

            // Act & Assert
            BusinessException exception = assertThrows(BusinessException.class, () ->
                    heritageItemService.createHeritageItemWith3DModel(request, invalidExtFile)
            );

            assertTrue(exception.getMessage().contains(".glb"));
            verify(minioClient, never()).putObject(any(PutObjectArgs.class));
            verify(heritageItemRepository, never()).save(any(HeritageItem.class));
        }

        @Test
        @DisplayName("Thất bại: Throw exception khi tọa độ PostGIS vượt ngoài phạm vi WGS84")
        void shouldThrowExceptionWhenCoordinatesOutOfBounds() throws Exception {
            // Arrange
            byte[] validGlbBytes = new byte[]{'g', 'l', 'T', 'F', 0x02, 0, 0, 0, 20, 0, 0, 0};
            MockMultipartFile glbFile = new MockMultipartFile(
                    "file",
                    "item.glb",
                    "model/gltf-binary",
                    validGlbBytes
            );

            // Vĩ độ không hợp lệ (> 90)
            CreateHeritageItemRequest request = CreateHeritageItemRequest.builder()
                    .title("Bình gốm")
                    .longitude(105.9125)
                    .latitude(95.0)
                    .build();

            // Act & Assert
            BusinessException exception = assertThrows(BusinessException.class, () ->
                    heritageItemService.createHeritageItemWith3DModel(request, glbFile)
            );

            assertTrue(exception.getMessage().contains("tọa độ") || exception.getMessage().contains("[-90..90]"));
            verify(minioClient, never()).putObject(any(PutObjectArgs.class));
            verify(heritageItemRepository, never()).save(any(HeritageItem.class));
        }
    }
}
