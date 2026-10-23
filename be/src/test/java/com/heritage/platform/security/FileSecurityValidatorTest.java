package com.heritage.platform.security;

import com.heritage.platform.common.exception.BusinessException;
import com.heritage.platform.common.util.FileSecurityValidator;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

import static org.junit.jupiter.api.Assertions.*;

class FileSecurityValidatorTest {

    @Test
    @DisplayName("Chấp nhận ảnh JPEG hợp lệ với Magic Bytes 0xFF 0xD8 0xFF")
    void shouldAcceptValidJpeg() {
        byte[] validJpegBytes = new byte[]{(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xE0, 0x00, 0x10};
        MockMultipartFile file = new MockMultipartFile("file", "artisan_pottery.jpg", "image/jpeg", validJpegBytes);

        assertDoesNotThrow(() -> FileSecurityValidator.validateImageMagicBytes(file));
    }

    @Test
    @DisplayName("Chặn tập tin giả mạo JPEG nhưng nội dung là script hoặc văn bản")
    void shouldBlockFakeJpegFile() {
        byte[] fakeBytes = "<?php phpinfo(); ?>".getBytes();
        MockMultipartFile fakeFile = new MockMultipartFile("file", "malicious_script.jpg", "image/jpeg", fakeBytes);

        BusinessException ex = assertThrows(BusinessException.class, () -> FileSecurityValidator.validateImageMagicBytes(fakeFile));
        assertTrue(ex.getMessage().contains("Sai Magic Bytes"));
    }

    @Test
    @DisplayName("Chấp nhận ảnh PNG hợp lệ với Magic Bytes 0x89 PNG")
    void shouldAcceptValidPng() {
        byte[] validPngBytes = new byte[]{(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00};
        MockMultipartFile file = new MockMultipartFile("file", "artisan_vase.png", "image/png", validPngBytes);

        assertDoesNotThrow(() -> FileSecurityValidator.validateImageMagicBytes(file));
    }

    @Test
    @DisplayName("Chặn tập tin SVG có chứa mã độc nhúng XSS")
    void shouldBlockSvgWithXssPayload() {
        String xssSvg = "<svg xmlns=\"http://www.w3.org/2000/svg\"><script>alert('xss')</script></svg>";
        MockMultipartFile file = new MockMultipartFile("file", "vector_logo.svg", "image/svg+xml", xssSvg.getBytes());

        BusinessException ex = assertThrows(BusinessException.class, () -> FileSecurityValidator.validateImageMagicBytes(file));
        assertTrue(ex.getMessage().contains("Cross-Site Scripting"));
    }

    @Test
    @DisplayName("Chấp nhận mô hình 3D .glb có magic header 'glTF'")
    void shouldAcceptValidGlbModel() {
        byte[] glbBytes = new byte[]{'g', 'l', 'T', 'F', 0x02, 0x00, 0x00, 0x00};
        MockMultipartFile file = new MockMultipartFile("file", "bat_trang_pottery.glb", "model/gltf-binary", glbBytes);

        assertDoesNotThrow(() -> FileSecurityValidator.validateGlbMagicBytes(file));
    }

    @Test
    @DisplayName("Chặn tập tin 3D .glb giả mạo không có magic header 'glTF'")
    void shouldBlockInvalidGlbModel() {
        byte[] corruptedGlb = new byte[]{'B', 'A', 'D', '!', 0x00, 0x00};
        MockMultipartFile file = new MockMultipartFile("file", "fake_pottery.glb", "model/gltf-binary", corruptedGlb);

        BusinessException ex = assertThrows(BusinessException.class, () -> FileSecurityValidator.validateGlbMagicBytes(file));
        assertTrue(ex.getMessage().contains("magic header glTF"));
    }

    @Test
    @DisplayName("Chấp nhận video MP4 có ISO ftyp header hợp lệ")
    void shouldAcceptValidMp4Video() {
        // Size: 0x00 0x00 0x00 0x18, ftyp, isom
        byte[] mp4Header = new byte[]{0x00, 0x00, 0x00, 0x18, 'f', 't', 'y', 'p', 'i', 's', 'o', 'm', 0x00, 0x00, 0x02, 0x00};
        MockMultipartFile file = new MockMultipartFile("file", "bat_trang_pottery.mp4", "video/mp4", mp4Header);

        assertDoesNotThrow(() -> FileSecurityValidator.validateVideoMagicBytes(file));
    }

    @Test
    @DisplayName("Chặn video MP4 giả mạo không có ftyp header")
    void shouldBlockFakeMp4Video() {
        byte[] fakeVideo = "This is a fake mp4 text script".getBytes();
        MockMultipartFile file = new MockMultipartFile("file", "exploit.mp4", "video/mp4", fakeVideo);

        BusinessException ex = assertThrows(BusinessException.class, () -> FileSecurityValidator.validateVideoMagicBytes(file));
        assertTrue(ex.getMessage().contains("Thiếu ISO ftyp header"));
    }

    @Test
    @DisplayName("Chấp nhận video WebM có EBML header hợp lệ")
    void shouldAcceptValidWebmVideo() {
        byte[] webmHeader = new byte[]{(byte) 0x1A, (byte) 0x45, (byte) 0xDF, (byte) 0xA3, 0x01, 0x00, 0x00};
        MockMultipartFile file = new MockMultipartFile("file", "van_phuc_silk.webm", "video/webm", webmHeader);

        assertDoesNotThrow(() -> FileSecurityValidator.validateVideoMagicBytes(file));
    }
}
