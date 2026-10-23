package com.heritage.platform.modules.passport.service;

import com.heritage.platform.common.exception.BusinessException;
import com.heritage.platform.modules.passport.dto.CreateHeritageItemRequest;
import com.heritage.platform.modules.passport.dto.HeritageItemResponse;
import com.heritage.platform.modules.passport.entity.HeritageItem;
import com.heritage.platform.modules.passport.repository.HeritageItemRepository;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@SpringBootTest
@ActiveProfiles("default")
@Transactional
@DisplayName("TDD Integration Test: HeritageItemService với H2/PostGIS Spatial Database")
class HeritageItemServiceIntegrationTest {

    @Autowired
    private HeritageItemService heritageItemService;

    @Autowired
    private HeritageItemRepository heritageItemRepository;

    @MockBean
    private MinioClient minioClient;

    @BeforeEach
    void setUp() throws Exception {
        // Mock MinIO upload để tập trung kiểm thử tích hợp DB và transaction
        doReturn(null).when(minioClient).putObject(any(PutObjectArgs.class));
    }

    @Test
    @DisplayName("Integration: Lưu thành công HeritageItem vào DB với PostGIS Point và truy vấn lại đúng tọa độ")
    void shouldPersistAndRetrieveHeritageItemWithSpatialPoint() {
        // Arrange
        byte[] validGlbBytes = new byte[]{'g', 'l', 'T', 'F', 0x02, 0, 0, 0, 20, 0, 0, 0};
        MockMultipartFile glbFile = new MockMultipartFile(
                "file",
                "antique_ceramic_vase.glb",
                "model/gltf-binary",
                validGlbBytes
        );

        Double longitude = 105.9125;
        Double latitude = 20.9781;

        CreateHeritageItemRequest request = CreateHeritageItemRequest.builder()
                .title("Lọ Hoa Men Ngọc Celadon")
                .description("Tuyệt tác gốm cổ phục dựng thủ công")
                .materialType("CERAMIC")
                .price(new BigDecimal("8900000.00"))
                .longitude(longitude)
                .latitude(latitude)
                .villageId(1L)
                .artisanId(1L)
                .build();

        // Act
        HeritageItemResponse response = heritageItemService.createHeritageItemWith3DModel(request, glbFile);

        // Assert Response
        assertNotNull(response.getId());
        assertNotNull(response.getItemCode());
        assertEquals("Lọ Hoa Men Ngọc Celadon", response.getTitle());
        assertEquals(longitude, response.getLongitude());
        assertEquals(latitude, response.getLatitude());

        // Assert Database Persistence
        Optional<HeritageItem> persistedOpt = heritageItemRepository.findById(response.getId());
        assertTrue(persistedOpt.isPresent());

        HeritageItem persistedItem = persistedOpt.get();
        assertEquals("Lọ Hoa Men Ngọc Celadon", persistedItem.getTitle());
        assertEquals(new BigDecimal("8900000.00"), persistedItem.getPrice());

        // Spatial Verification
        assertNotNull(persistedItem.getLocation());
        assertEquals(longitude, persistedItem.getLocation().getX());
        assertEquals(latitude, persistedItem.getLocation().getY());
        assertEquals(4326, persistedItem.getLocation().getSRID());
    }

    @Test
    @DisplayName("Integration: Rollback transaction khi upload file vượt quá 50MB (không lưu DB)")
    void shouldRollbackTransactionAndNotPersistWhenFileSizeExceeds50MB() {
        // Arrange
        byte[] oversizedBytes = new byte[50 * 1024 * 1024 + 1];
        oversizedBytes[0] = 'g';
        oversizedBytes[1] = 'l';
        oversizedBytes[2] = 'T';
        oversizedBytes[3] = 'F';

        MockMultipartFile oversizedFile = new MockMultipartFile(
                "file",
                "heavy_statue.glb",
                "model/gltf-binary",
                oversizedBytes
        );

        CreateHeritageItemRequest request = CreateHeritageItemRequest.builder()
                .title("Tượng gỗ Bát Tràng khổng lồ")
                .longitude(105.9125)
                .latitude(20.9781)
                .build();

        long initialCount = heritageItemRepository.count();

        // Act & Assert
        assertThrows(BusinessException.class, () ->
                heritageItemService.createHeritageItemWith3DModel(request, oversizedFile)
        );

        assertEquals(initialCount, heritageItemRepository.count());
    }
}
