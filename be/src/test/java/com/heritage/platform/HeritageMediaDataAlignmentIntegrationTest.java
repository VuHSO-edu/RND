package com.heritage.platform;

import com.heritage.platform.common.exception.BusinessException;
import com.heritage.platform.modules.artisan.entity.ArtisanProfile;
import com.heritage.platform.modules.artisan.repository.ArtisanProfileRepository;
import com.heritage.platform.modules.map.entity.MapLocation;
import com.heritage.platform.modules.map.repository.MapLocationRepository;
import com.heritage.platform.modules.product.entity.Product;
import com.heritage.platform.modules.product.repository.ProductRepository;
import com.heritage.platform.modules.user.entity.User;
import com.heritage.platform.modules.user.repository.UserRepository;
import com.heritage.platform.modules.village.entity.CraftVillage;
import com.heritage.platform.modules.village.repository.CraftVillageRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.DefaultTransactionDefinition;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("default")
@DisplayName("TDD Integration Test: Heritage Media & Data Alignment (DB & Entities)")
class HeritageMediaDataAlignmentIntegrationTest {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ArtisanProfileRepository artisanProfileRepository;

    @Autowired
    private CraftVillageRepository craftVillageRepository;

    @Autowired
    private MapLocationRepository mapLocationRepository;

    @Autowired
    private PlatformTransactionManager transactionManager;

    @Autowired
    private UserRepository userRepository;

    /** Các host nước ngoài / nguồn ảnh giả BỊ CẤM trong dữ liệu di sản (SPEC §3.1.2, AGENTS.md §7). */
    private static final List<String> BANNED_MEDIA_SUBSTRINGS = List.of(
            "images.unsplash.com",
            "images.pexels.com",
            "upload.wikimedia.org",
            "randomuser.me",
            "images.unsplash",
            "https://www.freepik"
    );

    private static void assertNotBanned(String url, String context) {
        assertNotNull(url, context + " không được null");
        for (String banned : BANNED_MEDIA_SUBSTRINGS) {
            assertFalse(url.contains(banned),
                    context + " BỊ CẤM chứa " + banned + " -> " + url);
        }
    }

    @Nested
    @DisplayName("1. Happy Path Tests: Tính Toàn Vẹn Dữ liệu Di sản")
    class HappyPathTests {

        @Test
        @Transactional(readOnly = true)
        @DisplayName("100% Sản phẩm phải có Nghệ nhân cùng thuộc Làng nghề của sản phẩm (Media-Subject Strict Matching)")
        void testAllProducts_MustMatchArtisanAndCraftVillageStrictly() {
            List<Product> products = productRepository.findAll();
            assertFalse(products.isEmpty(), "Hệ thống phải có ít nhất 1 sản phẩm mẫu");

            for (Product product : products) {
                assertNotNull(product.getArtisan(), "Sản phẩm '" + product.getName() + "' bắt buộc phải gắn với Nghệ nhân");
                assertNotNull(product.getCraftVillage(), "Sản phẩm '" + product.getName() + "' bắt buộc phải gắn với Làng nghề");
                assertNotNull(product.getArtisan().getCraftVillage(), "Nghệ nhân của sản phẩm '" + product.getName() + "' phải thuộc 1 Làng nghề");

                Long productVillageId = product.getCraftVillage().getId();
                Long artisanVillageId = product.getArtisan().getCraftVillage().getId();

                assertEquals(productVillageId, artisanVillageId,
                        String.format("LỖI LỆCH THỰC THỂ: Sản phẩm '%s' (thuộc làng ID %d) nhưng lại do Nghệ nhân '%s' (thuộc làng ID %d) tạo tác!",
                                product.getName(), productVillageId, product.getArtisan().getTitle(), artisanVillageId));
            }
        }

        @Test
        @Transactional(readOnly = true)
        @DisplayName("100% Sản phẩm phải có URL ảnh và video quy trình chế tác khớp với ngành nghề")
        void testAllProducts_MustHaveAuthenticCraftProcessVideoAndImage() {
            List<Product> products = productRepository.findAll();
            for (Product p : products) {
                assertNotNull(p.getImageUrl(), "Ảnh sản phẩm không được null");
                assertFalse(p.getImageUrl().isBlank(), "Ảnh sản phẩm không được rỗng");

                String video = p.getCreationProcessVideoUrl();
                assertNotNull(video, "Video chế tác của sản phẩm '" + p.getName() + "' không được null");
                assertFalse(video.isBlank(), "Video chế tác không được rỗng");

                String villageCraft = p.getCraftVillage().getCraftType();
                if ("Lụa tơ tằm".equalsIgnoreCase(villageCraft) || "Dệt lụa".equalsIgnoreCase(villageCraft)) {
                    assertFalse(video.contains("vuot-gom"), "Sản phẩm lụa không được dùng video vuốt gốm!");
                }
                if ("Đúc đồng".equalsIgnoreCase(villageCraft)) {
                    assertFalse(video.contains("vuot-gom"), "Sản phẩm đồ đồng không được dùng video vuốt gốm!");
                }
            }
        }

        @Test
        @Transactional(readOnly = true)
        @DisplayName("100% Làng nghề có tọa độ chuẩn trong Bounding Box Việt Nam và ảnh đại diện")
        void testAllCraftVillages_MustHaveValidCoordinatesAndCoverImage() {
            List<CraftVillage> villages = craftVillageRepository.findAll();
            assertFalse(villages.isEmpty(), "Phải có danh sách làng nghề khởi tạo");

            for (CraftVillage cv : villages) {
                assertNotNull(cv.getCoverImageUrl(), "Làng nghề '" + cv.getName() + "' phải có ảnh bìa");
                assertFalse(cv.getCoverImageUrl().isBlank());

                if (cv.getLatitude() != null && cv.getLongitude() != null) {
                    double lat = cv.getLatitude();
                    double lng = cv.getLongitude();
                    assertTrue(lat >= 8.5 && lat <= 23.5, "Vĩ độ làng nghề " + cv.getName() + " (" + lat + ") phải nằm trong Việt Nam");
                    assertTrue(lng >= 102.0 && lng <= 110.0, "Kinh độ làng nghề " + cv.getName() + " (" + lng + ") phải nằm trong Việt Nam");
                }
            }
        }

        @Test
        @Transactional(readOnly = true)
        @DisplayName("Các địa danh Di tích lịch sử trên bản đồ GIS không bị trùng lặp ảnh placeholder")
        void testMapLocations_MonumentsHaveAuthenticDistinctImages() {
            List<MapLocation> locations = mapLocationRepository.findAll();
            Set<String> imageUrls = new HashSet<>();

            int validImageCount = 0;
            for (MapLocation loc : locations) {
                if (loc.getImages() != null && !loc.getImages().isBlank()) {
                    validImageCount++;
                    imageUrls.add(loc.getImages());
                }
            }

            // Đảm bảo không xảy ra hiện tượng nhiều địa danh mà chỉ dùng 1-2 ảnh trùng nhau
            if (validImageCount >= 4) {
                assertTrue(imageUrls.size() >= 3, "Các di tích trên bản đồ phải có ảnh thực tế đặc trưng, không dùng chung 1 ảnh!");
            }
        }
    }

    @Nested
    @DisplayName("1b. Media Integrity Tests (Chống Host nước ngoài & Ảnh giả Chân dung)")
    class MediaIntegrityTests {

        @Test
        @Transactional(readOnly = true)
        @DisplayName("KHÔNG sản phẩm nào dùng ảnh host nước ngoài / ảnh giả (Unsplash, Wikimedia chết, ...)")
        void testProducts_MustUseAuthenticLocalOrAllowedMedia() {
            List<Product> products = productRepository.findAll();
            assertFalse(products.isEmpty(), "Hệ thống phải có ít nhất 1 sản phẩm mẫu");
            for (Product p : products) {
                if (p.getImageUrl() != null) {
                    assertNotBanned(p.getImageUrl(), "Ảnh sản phẩm '" + p.getName() + "'");
                }
            }
        }

        @Test
        @Transactional(readOnly = true)
        @DisplayName("KHÔNG Làng nghề nào dùng ảnh nước ngoài / URL Wikimedia chết làm ảnh bìa")
        void testVillages_CoverImagesMustBeLocalAuthentic() {
            List<CraftVillage> villages = craftVillageRepository.findAll();
            assertFalse(villages.isEmpty());
            for (CraftVillage cv : villages) {
                if (cv.getCoverImageUrl() != null) {
                    assertNotBanned(cv.getCoverImageUrl(), "Ảnh bìa làng '" + cv.getName() + "'");
                }
            }
        }

        @Test
        @Transactional(readOnly = true)
        @DisplayName("KHÔNG Điểm di tích nào chứa ảnh Wikimedia chết / host nước ngoài")
        void testMapLocations_MustNotUseBannedOrDeadHosts() {
            List<MapLocation> locations = mapLocationRepository.findAll();
            assertFalse(locations.isEmpty());
            for (MapLocation loc : locations) {
                if (loc.getImages() != null && !loc.getImages().isBlank()) {
                    assertNotBanned(loc.getImages(), "Ảnh di tích '" + loc.getTitle() + "'");
                }
            }
        }

        @Test
        @Transactional(readOnly = true)
        @DisplayName("Avatar Nghệ nhân / Admin / Hướng dẫn viên là empty-state SVG chuẩn, KHÔNG phải ảnh giả")
        void testUserAvatars_MustBeEmptyStateSvgNotFakePortrait() {
            List<User> users = userRepository.findAll();
            assertFalse(users.isEmpty(), "Phải có tài khoản khởi tạo");

            for (User user : users) {
                if (user.getAvatarUrl() == null || user.getAvatarUrl().isBlank()) {
                    continue; // Avatar null/trống cho phép (chưa có chân dung thật)
                }
                assertNotBanned(user.getAvatarUrl(), "Avatar người dùng '" + user.getUsername() + "'");
                assertTrue(user.getAvatarUrl().endsWith(".svg"),
                        "Avatar '" + user.getUsername() + "' phải là empty-state SVG chuẩn, KHÔNG dùng ảnh giả: " + user.getAvatarUrl());
            }
        }
    }

    @Nested
    @DisplayName("2. Boundary & Edge Case Tests (Biên & Ngoại lệ)")
    class BoundaryAndEdgeCaseTests {

        @Test
        @Transactional(readOnly = true)
        @DisplayName("Tra cứu sản phẩm theo SkuCode hoặc Slug không tồn tại trả về Optional.empty()")
        void testQueryNonExistentSkuOrSlug_ReturnsEmptyOptional() {
            Optional<Product> nonExistent = productRepository.findBySlugAndIsDeletedFalse("slug-khong-ton-tai-xyz-999");
            assertTrue(nonExistent.isEmpty());
        }

        @Test
        @Transactional
        @DisplayName("Thêm sản phẩm mới với Nghệ nhân và Làng nghề hợp lệ thành công")
        void testInsertProductWithStrictMatching_Passes() {
            CraftVillage village = craftVillageRepository.findAll().stream().findFirst()
                    .orElseThrow(() -> new BusinessException("Không tìm thấy làng nghề"));

            ArtisanProfile artisan = artisanProfileRepository.findAll().stream()
                    .filter(a -> a.getCraftVillage() != null && a.getCraftVillage().getId().equals(village.getId()))
                    .findFirst()
                    .orElseGet(() -> artisanProfileRepository.save(ArtisanProfile.builder()
                            .craftVillage(village)
                            .title("Nghệ nhân Mẫu")
                            .experienceYears(30)
                            .build()));

            Product validProduct = Product.builder()
                    .name("Tác phẩm Kiểm thử Hợp lệ")
                    .slug("tac-pham-kiem-thu-hop-le-" + System.currentTimeMillis())
                    .skuCode("TEST-SKU-" + System.currentTimeMillis())
                    .categoryId(1)
                    .description("Mô tả chi tiết tác phẩm kiểm thử hợp lệ")
                    .materialInfo("Chất liệu thủ công truyền thống")
                    .price(new BigDecimal("1500000.00"))
                    .craftVillage(village)
                    .artisan(artisan)
                    .imageUrl("/images/heritage/test.jpg")
                    .creationProcessVideoUrl("/videos/quy-trinh-test.mp4")
                    .status("PUBLISHED")
                    .build();

            Product saved = productRepository.save(validProduct);
            assertNotNull(saved.getId());
            assertEquals(village.getId(), saved.getArtisan().getCraftVillage().getId());
        }
    }

    @Nested
    @DisplayName("3. Transaction Rollback Tests (Rollback khi gặp lỗi)")
    class TransactionRollbackTests {

        @Test
        @DisplayName("Giao dịch tự động Rollback khi gặp ngoại lệ trong quá trình nạp/đồng bộ dữ liệu")
        void testTransactionRollbackOnSyncFailure_PreservesDatabaseState() {
            long initialProductCount = productRepository.count();

            TransactionStatus status = transactionManager.getTransaction(new DefaultTransactionDefinition());
            try {
                // Tạo một sản phẩm tạm trong transaction
                CraftVillage village = craftVillageRepository.findAll().stream().findFirst().orElse(null);
                ArtisanProfile artisan = artisanProfileRepository.findAll().stream().findFirst().orElse(null);
                if (village != null && artisan != null) {
                    Product tempProduct = Product.builder()
                            .name("Sản phẩm Rollback Test")
                            .slug("san-pham-rollback-test-" + System.currentTimeMillis())
                            .skuCode("RB-SKU-" + System.currentTimeMillis())
                            .description("Mô tả kiểm thử rollback")
                            .materialInfo("Chất liệu kiểm thử rollback")
                            .categoryId(1)
                            .price(new BigDecimal("990000.00"))
                            .artisan(artisan)
                            .craftVillage(village)
                            .status("DRAFT")
                            .build();
                    productRepository.saveAndFlush(tempProduct);
                }

                // Cố ý ném lỗi để kiểm tra cơ chế rollback
                throw new RuntimeException("CỐ Ý GÂY LỖI ĐỂ KIỂM TRA ROLLBACK TRANSACTION");
            } catch (RuntimeException ex) {
                // Rollback transaction
                transactionManager.rollback(status);
            }

            // Kiểm tra số lượng bản ghi không đổi sau khi rollback
            long finalProductCount = productRepository.count();
            assertEquals(initialProductCount, finalProductCount, "Số lượng sản phẩm sau khi rollback phải giữ nguyên như ban đầu!");
        }
    }
}
