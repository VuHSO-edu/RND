package com.heritage.platform.modules.product;

import com.heritage.platform.common.exception.BusinessException;
import com.heritage.platform.modules.artisan.entity.ArtisanProfile;
import com.heritage.platform.modules.artisan.repository.ArtisanProfileRepository;
import com.heritage.platform.modules.product.dto.QuickSubmitProductRequest;
import com.heritage.platform.modules.product.entity.Product;
import com.heritage.platform.modules.product.repository.ProductRepository;
import com.heritage.platform.modules.product.service.ProductService;
import com.heritage.platform.modules.user.entity.User;
import com.heritage.platform.modules.user.repository.UserRepository;
import com.heritage.platform.modules.village.entity.CraftVillage;
import com.heritage.platform.modules.village.repository.CraftVillageRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("default")
@Transactional
@DisplayName("TDD Integration Test: ProductService - quickSubmitProduct với Cơ sở dữ liệu")
class ProductServiceQuickSubmitIntegrationTest {

    @Autowired
    private ProductService productService;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ArtisanProfileRepository artisanProfileRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CraftVillageRepository craftVillageRepository;

    private User savedArtisanUser;
    private ArtisanProfile savedArtisanProfile;

    @BeforeEach
    void setUp() {
        CraftVillage village = craftVillageRepository.findAll().stream().findFirst().orElseGet(() ->
                craftVillageRepository.save(CraftVillage.builder()
                        .name("Làng gốm Bát Tràng")
                        .slug("lang-gom-bat-trang-test")
                        .region("Bac_Bo")
                        .province("Hà Nội")
                        .historicalSummary("Làng nghề nghìn năm tuổi")
                        .latitude(20.9781)
                        .longitude(105.9125)
                        .build())
        );

        savedArtisanUser = userRepository.save(User.builder()
                .username("artisan_integration_" + System.currentTimeMillis())
                .email("artisan_" + System.currentTimeMillis() + "@heritage.vn")
                .passwordHash("$2a$10$abcdefghijklmnopqrstuvwxyz123456")
                .role("ARTISAN")
                .fullName("Nghệ nhân Trần Văn Hải")
                .phone("09" + (System.currentTimeMillis() % 100000000))
                .build());

        savedArtisanProfile = artisanProfileRepository.save(ArtisanProfile.builder()
                .user(savedArtisanUser)
                .craftVillage(village)
                .title("Nghệ nhân Nhân Dân")
                .bio("Chuyên phục dựng men gốm cổ")
                .experienceYears(35)
                .workshopAddress("Số 12, Thôn 1 Làng Cổ Bát Tràng, Gia Lâm, Hà Nội")
                .build());
    }

    @Test
    @DisplayName("Integration: Lưu thành công Sản phẩm đăng ký nhanh vào Database với PostGIS Point")
    void shouldPersistProductWithSpatialPointInDatabase() {
        // Arrange
        QuickSubmitProductRequest request = QuickSubmitProductRequest.builder()
                .name("Chóe Men Lam Cổ")
                .categoryId(1)
                .materialInfo("Đất sét Trúc Thôn, Men lam Đại Việt")
                .price(new BigDecimal("18500000.00"))
                .artisanStory("Được nung củi liên tục ở 1300 độ C")
                .artisanVoiceAudioUrl("http://localhost:9000/heritage-media/voices/choe_lam_voice.mp3")
                .imageUrl("http://localhost:9000/heritage-media/images/choe_lam.webp")
                .latitude(20.9781)
                .longitude(105.9125)
                .build();

        // Act
        Product saved = productService.quickSubmitProduct(savedArtisanUser.getId(), request);

        // Assert
        assertNotNull(saved.getId());
        assertEquals("PENDING_APPROVAL", saved.getStatus());
        assertEquals("VOICE_ASSISTED", saved.getSubmissionMode());
        assertEquals(request.getArtisanVoiceAudioUrl(), saved.getArtisanVoiceAudioUrl());

        // Truy vấn lại từ DB để kiểm tra tính toàn vẹn PostGIS
        Optional<Product> foundOpt = productRepository.findById(saved.getId());
        assertTrue(foundOpt.isPresent());
        Product found = foundOpt.get();

        assertNotNull(found.getWorkshopLocation());
        assertEquals(105.9125, found.getWorkshopLocation().getX());
        assertEquals(20.9781, found.getWorkshopLocation().getY());
        assertEquals(4326, found.getWorkshopLocation().getSRID());
    }

    @Test
    @DisplayName("Integration: Rollback Transaction khi gặp ngoại lệ validation giá bán hoặc nghệ nhân")
    void shouldRollbackTransactionWhenExceptionOccurs() {
        QuickSubmitProductRequest invalidRequest = QuickSubmitProductRequest.builder()
                .name("Sản phẩm lỗi")
                .price(new BigDecimal("5000000.00"))
                .latitude(150.0) // Vĩ độ vượt quá 90 độ gây ngoại lệ
                .longitude(105.0)
                .build();

        long initialCount = productRepository.count();

        // Act & Assert
        assertThrows(BusinessException.class, () ->
                productService.quickSubmitProduct(savedArtisanUser.getId(), invalidRequest)
        );

        // Đảm bảo không có bản ghi nào bị ghi rác vào DB (Rollback)
        assertEquals(initialCount, productRepository.count());
    }
}
