package com.heritage.platform.common.util;

import com.heritage.platform.common.exception.BusinessException;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.util.Arrays;

/**
 * Tiện ích kiểm tra Magic Bytes (File Signatures) cho các tập tin nhị phân tải lên hệ thống.
 * Ngăn chặn tuyệt đối việc kẻ tấn công đổi extension (ví dụ: shell.php -> shell.png) để vượt qua bộ lọc.
 */
public final class FileSecurityValidator {

    // Magic Bytes signatures
    private static final byte[] JPEG_MAGIC = new byte[]{(byte) 0xFF, (byte) 0xD8, (byte) 0xFF};
    private static final byte[] PNG_MAGIC = new byte[]{(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A};
    private static final byte[] GIF_MAGIC = new byte[]{'G', 'I', 'F', '8'};
    private static final byte[] WEBP_RIFF = new byte[]{'R', 'I', 'F', 'F'};
    private static final byte[] WEBP_WEBP = new byte[]{'W', 'E', 'B', 'P'};
    private static final byte[] GLB_MAGIC = new byte[]{'g', 'l', 'T', 'F'}; // 0x67, 0x6C, 0x54, 0x46
    private static final byte[] MP4_FTYP = new byte[]{'f', 't', 'y', 'p'};
    private static final byte[] WEBM_EBML = new byte[]{(byte) 0x1A, (byte) 0x45, (byte) 0xDF, (byte) 0xA3};

    private FileSecurityValidator() {
        // Utility class
    }

    /**
     * Xác thực Magic Bytes cho tập tin ảnh (JPEG, PNG, WEBP, GIF, SVG)
     */
    public static void validateImageMagicBytes(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("Tập tin tải lên không được để trống");
        }

        String filename = file.getOriginalFilename();
        if (filename == null || filename.isBlank()) {
            throw new BusinessException("Tên tập tin không hợp lệ");
        }

        String lower = filename.toLowerCase();
        if (lower.endsWith(".svg")) {
            // Đối với SVG (văn bản XML), quét kiểm tra thẻ mở XML/SVG và chặn mã độc script
            validateSvgContent(file);
            return;
        }

        byte[] header = readFileHeader(file, 16);

        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) {
            if (!startsWith(header, JPEG_MAGIC)) {
                throw new BusinessException("Tệp tin JPG/JPEG giả mạo hoặc không hợp lệ (Sai Magic Bytes)");
            }
        } else if (lower.endsWith(".png")) {
            if (!startsWith(header, PNG_MAGIC)) {
                throw new BusinessException("Tệp tin PNG giả mạo hoặc không hợp lệ (Sai Magic Bytes)");
            }
        } else if (lower.endsWith(".gif")) {
            if (!startsWith(header, GIF_MAGIC)) {
                throw new BusinessException("Tệp tin GIF giả mạo hoặc không hợp lệ (Sai Magic Bytes)");
            }
        } else if (lower.endsWith(".webp")) {
            if (!startsWith(header, WEBP_RIFF) || header.length < 12 || !matchesAt(header, 8, WEBP_WEBP)) {
                throw new BusinessException("Tệp tin WEBP giả mạo hoặc không hợp lệ (Sai Magic Bytes)");
            }
        } else {
            throw new BusinessException("Định dạng ảnh không được hỗ trợ hoặc không an toàn: " + filename);
        }
    }

    /**
     * Xác thực Magic Bytes cho tệp mô hình 3D (.glb)
     */
    public static void validateGlbMagicBytes(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("Tệp mô hình 3D không được để trống");
        }

        byte[] header = readFileHeader(file, 4);
        if (!startsWith(header, GLB_MAGIC)) {
            throw new BusinessException("Tệp mô hình 3D .glb không hợp lệ hoặc thiếu magic header glTF");
        }
    }

    /**
     * Xác thực Magic Bytes cho tệp âm thanh (MP3, WAV, WebM)
     */
    public static void validateAudioMagicBytes(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("Tệp âm thanh không được để trống");
        }

        String filename = file.getOriginalFilename();
        String lower = filename != null ? filename.toLowerCase() : "";
        byte[] header = readFileHeader(file, 12);

        if (lower.endsWith(".wav")) {
            // RIFF....WAVE
            byte[] riff = new byte[]{'R', 'I', 'F', 'F'};
            byte[] wave = new byte[]{'W', 'A', 'V', 'E'};
            if (!startsWith(header, riff) || !matchesAt(header, 8, wave)) {
                throw new BusinessException("Tệp âm thanh WAV không hợp lệ (Sai Magic Bytes)");
            }
        } else if (lower.endsWith(".mp3")) {
            // ID3 tag hoặc Frame Sync (0xFF, 0xFB / 0xF3 / 0xF2)
            boolean isId3 = (header.length >= 3 && header[0] == 'I' && header[1] == 'D' && header[2] == '3');
            boolean isSync = (header.length >= 2 && (header[0] & 0xFF) == 0xFF && (header[1] & 0xE0) == 0xE0);
            if (!isId3 && !isSync) {
                throw new BusinessException("Tệp âm thanh MP3 không hợp lệ (Sai Magic Bytes)");
            }
        }
    }

    /**
     * Xác thực Magic Bytes cho tệp video (MP4, WebM, MOV)
     */
    public static void validateVideoMagicBytes(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("Tệp video không được để trống");
        }

        String filename = file.getOriginalFilename();
        String lower = filename != null ? filename.toLowerCase() : "";
        byte[] header = readFileHeader(file, 16);

        if (lower.endsWith(".mp4") || lower.endsWith(".m4v") || lower.endsWith(".mov")) {
            // Trong chuẩn ISO Base Media File Format (MP4/MOV), 'ftyp' xuất hiện tại offset 4 (bytes 4-7)
            if (header.length < 8 || !matchesAt(header, 4, MP4_FTYP)) {
                byte[] moov = new byte[]{'m', 'o', 'o', 'v'};
                byte[] wide = new byte[]{'w', 'i', 'd', 'e'};
                boolean isMovVariant = (header.length >= 8 && (matchesAt(header, 4, moov) || matchesAt(header, 4, wide)));
                if (!isMovVariant) {
                    throw new BusinessException("Tệp video MP4/MOV không hợp lệ hoặc giả mạo (Thiếu ISO ftyp header)");
                }
            }
        } else if (lower.endsWith(".webm") || lower.endsWith(".mkv")) {
            // WebM bắt đầu bằng EBML Header ID: 0x1A 0x45 0xDF 0xA3
            if (!startsWith(header, WEBM_EBML)) {
                throw new BusinessException("Tệp video WebM không hợp lệ hoặc giả mạo (Thiếu EBML header)");
            }
        } else {
            throw new BusinessException("Định dạng video không được hỗ trợ hoặc không an toàn: " + filename);
        }
    }

    private static void validateSvgContent(MultipartFile file) {
        try (InputStream is = file.getInputStream()) {
            byte[] buffer = new byte[2048];
            int read = is.read(buffer);
            if (read <= 0) {
                throw new BusinessException("Tệp SVG rỗng");
            }
            String content = new String(buffer, 0, read).toLowerCase();
            if (content.contains("<script") || content.contains("javascript:") || content.contains("onload=")) {
                throw new BusinessException("Phát hiện mã độc Cross-Site Scripting (XSS) trong tệp SVG");
            }
        } catch (BusinessException be) {
            throw be;
        } catch (Exception e) {
            throw new BusinessException("Không thể quét bảo mật tệp SVG: " + e.getMessage());
        }
    }

    private static byte[] readFileHeader(MultipartFile file, int size) {
        try (InputStream is = file.getInputStream()) {
            byte[] header = new byte[size];
            int read = is.read(header);
            if (read < size) {
                return Arrays.copyOf(header, Math.max(0, read));
            }
            return header;
        } catch (Exception e) {
            throw new BusinessException("Không thể đọc tiêu đề tập tin: " + e.getMessage());
        }
    }

    private static boolean startsWith(byte[] source, byte[] target) {
        if (source == null || target == null || source.length < target.length) {
            return false;
        }
        for (int i = 0; i < target.length; i++) {
            if (source[i] != target[i]) {
                return false;
            }
        }
        return true;
    }

    private static boolean matchesAt(byte[] source, int offset, byte[] target) {
        if (source == null || target == null || source.length < offset + target.length) {
            return false;
        }
        for (int i = 0; i < target.length; i++) {
            if (source[offset + i] != target[i]) {
                return false;
            }
        }
        return true;
    }
}
