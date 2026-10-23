package com.heritage.platform.modules.storage.service;

import com.heritage.platform.common.config.MinioProperties;
import com.heritage.platform.common.exception.BusinessException;
import com.heritage.platform.modules.storage.dto.FileUploadResponse;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import io.minio.RemoveObjectArgs;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class MinioStorageServiceImpl implements StorageService {

    private static final long MAX_IMAGE_SIZE = 10 * 1024 * 1024L; // 10MB (Theo quy chuẩn Di sản)
    private static final long MAX_VIDEO_SIZE = 100 * 1024 * 1024L; // 100MB (Video chế tác làng nghề)
    private static final long MAX_MODEL_3D_SIZE = 15 * 1024 * 1024L; // 15MB (Theo quy chuẩn Di sản - Model 3D Draco)

    private static final String[] ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".svg"};
    private static final String[] ALLOWED_VIDEO_EXTENSIONS = {".mp4", ".webm", ".mov", ".m4v"};
    private static final String[] ALLOWED_MODEL_3D_EXTENSIONS = {".glb", ".gltf"};

    private final MinioClient minioClient;
    private final MinioProperties minioProperties;

    @Override
    public FileUploadResponse uploadImage(MultipartFile file) {
        com.heritage.platform.common.util.FileSecurityValidator.validateImageMagicBytes(file);
        return uploadFile(file, "images", MAX_IMAGE_SIZE, ALLOWED_IMAGE_EXTENSIONS);
    }

    @Override
    public FileUploadResponse uploadVideo(MultipartFile file) {
        com.heritage.platform.common.util.FileSecurityValidator.validateVideoMagicBytes(file);
        return uploadFile(file, "videos", MAX_VIDEO_SIZE, ALLOWED_VIDEO_EXTENSIONS);
    }

    @Override
    public FileUploadResponse uploadModel3D(MultipartFile file) {
        validateModel3D(file);
        com.heritage.platform.common.util.FileSecurityValidator.validateGlbMagicBytes(file);
        return uploadFile(file, "models-3d", MAX_MODEL_3D_SIZE, ALLOWED_MODEL_3D_EXTENSIONS);
    }

    private void validateModel3D(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("Tệp mô hình 3D không được để trống");
        }
        if (file.getSize() > MAX_MODEL_3D_SIZE) {
            throw new BusinessException("Dung lượng mô hình 3D vượt quá giới hạn 15MB");
        }
        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null || originalFilename.isBlank()) {
            throw new BusinessException("Tên tệp mô hình 3D không hợp lệ");
        }
        String lowerCaseName = originalFilename.toLowerCase();
        if (!lowerCaseName.endsWith(".glb") && !lowerCaseName.endsWith(".gltf")) {
            throw new BusinessException("Chỉ chấp nhận định dạng mô hình 3D .glb hoặc .gltf");
        }

        // Kiểm tra magic header đối với tệp nhị phân .glb (ASCII: 'g','l','T','F' = 0x67, 0x6C, 0x54, 0x46)
        if (lowerCaseName.endsWith(".glb")) {
            try (InputStream is = file.getInputStream()) {
                byte[] header = new byte[4];
                int bytesRead = is.read(header);
                if (bytesRead >= 4) {
                    boolean isGltfMagic = (header[0] == 'g' && header[1] == 'l' && header[2] == 'T' && header[3] == 'F');
                    if (!isGltfMagic) {
                        throw new BusinessException("Tệp .glb không hợp lệ hoặc thiếu magic header glTF");
                    }
                }
            } catch (BusinessException be) {
                throw be;
            } catch (Exception e) {
                throw new BusinessException("Không thể xác thực cấu trúc tệp .glb: " + e.getMessage());
            }
        }
    }

    @Override
    public FileUploadResponse uploadFile(MultipartFile file, String folder, long maxSizeBytes, String[] allowedExtensions) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("Tệp tin tải lên không được để trống");
        }

        if (file.getSize() > maxSizeBytes) {
            long maxMb = maxSizeBytes / (1024 * 1024);
            throw new BusinessException("Kích thước tệp vượt quá giới hạn cho phép (" + maxMb + "MB)");
        }

        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null || originalFilename.isBlank()) {
            originalFilename = "file_" + System.currentTimeMillis();
        }

        String lowerCaseName = originalFilename.toLowerCase();
        boolean validExtension = Arrays.stream(allowedExtensions).anyMatch(lowerCaseName::endsWith);
        if (!validExtension) {
            throw new BusinessException("Định dạng tệp không được hỗ trợ. Các định dạng hợp lệ: " + Arrays.toString(allowedExtensions));
        }

        // Tạo đường dẫn object dạng: folder/yyyy/MM/uuid-ten-tap-tin
        String safeName = originalFilename.replaceAll("[^a-zA-Z0-9.-]", "_");
        String datePath = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy/MM"));
        String uniqueId = UUID.randomUUID().toString().substring(0, 8);
        String objectKey = folder + "/" + datePath + "/" + uniqueId + "-" + safeName;

        try (InputStream inputStream = file.getInputStream()) {
            String contentType = file.getContentType();
            if (contentType == null || contentType.isBlank()) {
                contentType = "application/octet-stream";
            }

            minioClient.putObject(
                    PutObjectArgs.builder()
                            .bucket(minioProperties.getBucketName())
                            .object(objectKey)
                            .stream(inputStream, file.getSize(), -1)
                            .contentType(contentType)
                            .build()
            );

            String fileUrl = minioProperties.getPublicUrlPrefix() + "/" + objectKey;
            log.info("[MINIO] Tải lên thành công: {} -> {}", originalFilename, fileUrl);

            return FileUploadResponse.builder()
                    .fileUrl(fileUrl)
                    .objectKey(objectKey)
                    .originalFileName(originalFilename)
                    .contentType(contentType)
                    .sizeBytes(file.getSize())
                    .formattedSize(formatSize(file.getSize()))
                    .build();

        } catch (Exception e) {
            log.error("[MINIO] Lỗi khi tải tệp lên MinIO: {}", e.getMessage(), e);
            throw new BusinessException("Không thể tải tệp lên máy chủ lưu trữ MinIO: " + e.getMessage());
        }
    }

    @Override
    public void deleteFile(String objectKey) {
        if (objectKey == null || objectKey.isBlank()) {
            return;
        }

        // Nếu người dùng truyền vào cả URL đầy đủ, bóc tách lấy objectKey
        String normalizedKey = objectKey;
        if (normalizedKey.contains(minioProperties.getBucketName() + "/")) {
            normalizedKey = normalizedKey.substring(normalizedKey.indexOf(minioProperties.getBucketName() + "/") + minioProperties.getBucketName().length() + 1);
        }

        try {
            minioClient.removeObject(
                    RemoveObjectArgs.builder()
                            .bucket(minioProperties.getBucketName())
                            .object(normalizedKey)
                            .build()
            );
            log.info("[MINIO] Đã xóa tệp: {}", normalizedKey);
        } catch (Exception e) {
            log.error("[MINIO] Lỗi khi xóa tệp {}: {}", normalizedKey, e.getMessage());
            throw new BusinessException("Không thể xóa tệp từ MinIO: " + e.getMessage());
        }
    }

    private String formatSize(long bytes) {
        if (bytes < 1024) return bytes + " B";
        int exp = (int) (Math.log(bytes) / Math.log(1024));
        char pre = "KMGTPE".charAt(exp - 1);
        return String.format("%.1f %sB", bytes / Math.pow(1024, exp), pre);
    }
}
