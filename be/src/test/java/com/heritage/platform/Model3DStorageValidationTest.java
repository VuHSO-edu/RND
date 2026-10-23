package com.heritage.platform;

import com.heritage.platform.common.config.MinioProperties;
import com.heritage.platform.common.exception.BusinessException;
import com.heritage.platform.modules.storage.dto.FileUploadResponse;
import com.heritage.platform.modules.storage.service.MinioStorageServiceImpl;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class Model3DStorageValidationTest {

    @Mock
    private MinioClient minioClient;

    @Mock
    private MinioProperties minioProperties;

    private MinioStorageServiceImpl storageService;

    @BeforeEach
    void setUp() {
        storageService = new MinioStorageServiceImpl(minioClient, minioProperties);
    }

    @Test
    @DisplayName("Constraint: Từ chối tệp mô hình 3D rỗng")
    void shouldRejectEmptyModel3D() {
        MockMultipartFile emptyFile = new MockMultipartFile(
                "file",
                "vase.glb",
                "model/gltf-binary",
                new byte[0]
        );

        BusinessException ex = assertThrows(BusinessException.class, () -> storageService.uploadModel3D(emptyFile));
        assertTrue(ex.getMessage().contains("không được để trống"));
    }

    @Test
    @DisplayName("Constraint: Từ chối tệp mô hình 3D vượt quá 15MB")
    void shouldRejectOversizedModel3D() {
        // Tạo file giả lập vượt quá 15MB (15MB + 1 byte)
        byte[] oversizedData = new byte[15 * 1024 * 1024 + 1];
        oversizedData[0] = 'g';
        oversizedData[1] = 'l';
        oversizedData[2] = 'T';
        oversizedData[3] = 'F';

        MockMultipartFile largeFile = new MockMultipartFile(
                "file",
                "pottery_huge.glb",
                "model/gltf-binary",
                oversizedData
        );

        BusinessException ex = assertThrows(BusinessException.class, () -> storageService.uploadModel3D(largeFile));
        assertTrue(ex.getMessage().contains("vượt quá giới hạn 15MB"));
    }

    @Test
    @DisplayName("Constraint: Từ chối định dạng tệp 3D không phải .glb hoặc .gltf")
    void shouldRejectNonGlbExtensions() {
        MockMultipartFile invalidExtFile = new MockMultipartFile(
                "file",
                "statue.obj",
                "application/octet-stream",
                new byte[]{1, 2, 3, 4}
        );

        BusinessException ex = assertThrows(BusinessException.class, () -> storageService.uploadModel3D(invalidExtFile));
        assertTrue(ex.getMessage().contains("Chỉ chấp nhận định dạng mô hình 3D .glb hoặc .gltf"));
    }

    @Test
    @DisplayName("Constraint: Từ chối tệp .glb thiếu magic header glTF")
    void shouldRejectGlbWithCorruptedMagicHeader() {
        byte[] corruptedData = new byte[]{'B', 'A', 'D', '!', 0, 0, 0, 0};
        MockMultipartFile badHeaderFile = new MockMultipartFile(
                "file",
                "bronze_drum.glb",
                "model/gltf-binary",
                corruptedData
        );

        BusinessException ex = assertThrows(BusinessException.class, () -> storageService.uploadModel3D(badHeaderFile));
        assertTrue(ex.getMessage().contains("magic header glTF"));
    }

    @Test
    @DisplayName("Constraint: Chấp nhận tệp .glb hợp lệ (<= 15MB và đúng header glTF)")
    void shouldAcceptValidGlbModel() throws Exception {
        byte[] validGlbBytes = new byte[]{'g', 'l', 'T', 'F', 0x02, 0, 0, 0, 20, 0, 0, 0};
        MockMultipartFile validGlb = new MockMultipartFile(
                "file",
                "dong_son_drum.glb",
                "model/gltf-binary",
                validGlbBytes
        );

        when(minioProperties.getBucketName()).thenReturn("heritage-media");
        when(minioProperties.getPublicUrlPrefix()).thenReturn("http://localhost:9000/heritage-media");

        FileUploadResponse response = storageService.uploadModel3D(validGlb);

        assertNotNull(response);
        assertEquals("dong_son_drum.glb", response.getOriginalFileName());
        assertTrue(response.getFileUrl().contains("models-3d"));
    }
}
