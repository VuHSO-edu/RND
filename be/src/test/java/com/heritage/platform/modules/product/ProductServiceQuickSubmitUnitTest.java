package com.heritage.platform.modules.product;

import com.heritage.platform.common.exception.BusinessException;
import com.heritage.platform.modules.artisan.entity.ArtisanProfile;
import com.heritage.platform.modules.artisan.repository.ArtisanProfileRepository;
import com.heritage.platform.modules.product.dto.QuickSubmitProductRequest;
import com.heritage.platform.modules.product.entity.Product;
import com.heritage.platform.modules.product.repository.ProductRepository;
import com.heritage.platform.modules.product.service.ProductService;
import com.heritage.platform.modules.user.entity.User;
import com.heritage.platform.modules.village.entity.CraftVillage;
import org.junit.jupiter.api.BeforeEach;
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

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("TDD Unit Test: ProductService - quickSubmitProduct")
class ProductServiceQuickSubmitUnitTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private ArtisanProfileRepository artisanProfileRepository;

    @InjectMocks
    private ProductService productService;

    private final GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);

    private User mockUser;
    private ArtisanProfile mockArtisan;
    private CraftVillage mockVillage;

    @BeforeEach
    void setUp() {
        mockUser = User.builder()
                .id(99L)
                .username("artisan_dohai")
                .role("ARTISAN")
                .build();

        Point villagePoint = geometryFactory.createPoint(new Coordinate(105.9125, 20.9781));
        mockVillage = CraftVillage.builder()
                .id(1L)
                .name("Làng gốm Bát Tràng")
                .latitude(20.9781)
                .longitude(105.9125)
                .coordinates(villagePoint)
                .build();

        mockArtisan = ArtisanProfile.builder()
                .id(10L)
                .user(mockUser)
                .title("Nghệ nhân Ưu tú")
                .craftVillage(mockVillage)
                .build();
    }

    @Nested
    @DisplayName("Nộp bài Đăng ký Nhanh Hợp Lệ (Happy Path)")
    class HappyPathTests {

        @Test
        @DisplayName("Thành công: Nghệ nhân nộp bài kèm audio giọng nói và tọa độ GPS chỉ định")
        void shouldQuickSubmitProductSuccessfullyWithExplicitCoordinates() {
            // Arrange
            QuickSubmitProductRequest request = QuickSubmitProductRequest.builder()
                    .name("Bình Hút Lộc Men Rạn Cổ")
                    .categoryId(1)
                    .materialInfo("Đất sét trắng, bài men rạn truyền thống")
                    .price(new BigDecimal("15000000.00"))
                    .artisanStory("Chiếc bình này tôi vuốt tay liên tục trong 3 ngày...")
                    .artisanVoiceAudioUrl("http://localhost:9000/heritage-media/voices/dohai_voice_01.mp3")
                    .imageUrl("http://localhost:9000/heritage-media/images/binh_ran_hero.webp")
                    .latitude(20.9785)
                    .longitude(105.9130)
                    .build();

            when(artisanProfileRepository.findByUserIdAndIsDeletedFalse(mockUser.getId())).thenReturn(Optional.of(mockArtisan));
            when(productRepository.save(any(Product.class))).thenAnswer(invocation -> {
                Product p = invocation.getArgument(0);
                p.setId(200L);
                return p;
            });

            // Act
            Product result = productService.quickSubmitProduct(mockUser.getId(), request);

            // Assert
            assertNotNull(result);
            assertEquals(200L, result.getId());
            assertEquals("PENDING_APPROVAL", result.getStatus());
            assertEquals("VOICE_ASSISTED", result.getSubmissionMode());
            assertEquals(request.getArtisanVoiceAudioUrl(), result.getArtisanVoiceAudioUrl());
            assertEquals(request.getArtisanStory(), result.getArtisanStory());

            // Verify Repository saved entity with PostGIS Point(lng, lat)
            ArgumentCaptor<Product> captor = ArgumentCaptor.forClass(Product.class);
            verify(productRepository, times(1)).save(captor.capture());
            Product saved = captor.getValue();
            assertNotNull(saved.getWorkshopLocation());
            assertEquals(105.9130, saved.getWorkshopLocation().getX());
            assertEquals(20.9785, saved.getWorkshopLocation().getY());
            assertEquals(4326, saved.getWorkshopLocation().getSRID());
        }

        @Test
        @DisplayName("Thành công: Nghệ nhân không gửi tọa độ -> Tự động kế thừa tọa độ từ làng nghề của nghệ nhân")
        void shouldFallbackToVillageCoordinatesWhenRequestOmitsCoordinates() {
            // Arrange
            QuickSubmitProductRequest request = QuickSubmitProductRequest.builder()
                    .name("Âm trà tử sa")
                    .categoryId(1)
                    .price(new BigDecimal("2500000.00"))
                    .imageUrl("http://localhost:9000/heritage-media/images/am_tra.webp")
                    .latitude(null)
                    .longitude(null)
                    .build();

            when(artisanProfileRepository.findByUserIdAndIsDeletedFalse(mockUser.getId())).thenReturn(Optional.of(mockArtisan));
            when(productRepository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));

            // Act
            Product result = productService.quickSubmitProduct(mockUser.getId(), request);

            // Assert
            assertNotNull(result);
            assertNotNull(result.getWorkshopLocation());
            assertEquals(105.9125, result.getWorkshopLocation().getX());
            assertEquals(20.9781, result.getWorkshopLocation().getY());
        }
    }

    @Nested
    @DisplayName("Ngoại lệ & Xử lý Biên (Edge Cases)")
    class ErrorAndEdgeCaseTests {

        @Test
        @DisplayName("Ngoại lệ: Ném BusinessException khi User chưa được khởi tạo hồ sơ Nghệ nhân")
        void shouldThrowExceptionWhenArtisanProfileNotFound() {
            QuickSubmitProductRequest request = QuickSubmitProductRequest.builder()
                    .name("Tác phẩm chưa có profile")
                    .price(new BigDecimal("1000000.00"))
                    .build();

            when(artisanProfileRepository.findByUserIdAndIsDeletedFalse(mockUser.getId())).thenReturn(Optional.empty());

            BusinessException ex = assertThrows(BusinessException.class, () ->
                    productService.quickSubmitProduct(mockUser.getId(), request)
            );

            assertTrue(ex.getMessage().contains("Không tìm thấy hồ sơ Nghệ nhân"));
            verify(productRepository, never()).save(any(Product.class));
        }

        @Test
        @DisplayName("Ngoại lệ: Ném BusinessException khi tọa độ gửi lên vượt ngoài dải WGS84")
        void shouldThrowExceptionWhenCoordinatesInvalid() {
            QuickSubmitProductRequest request = QuickSubmitProductRequest.builder()
                    .name("Lọ hoa lỗi tọa độ")
                    .price(new BigDecimal("1000000.00"))
                    .latitude(98.0) // Vĩ độ > 90 là không hợp lệ
                    .longitude(105.0)
                    .build();

            when(artisanProfileRepository.findByUserIdAndIsDeletedFalse(mockUser.getId())).thenReturn(Optional.of(mockArtisan));

            BusinessException ex = assertThrows(BusinessException.class, () ->
                    productService.quickSubmitProduct(mockUser.getId(), request)
            );

            assertTrue(ex.getMessage().contains("Vĩ độ không hợp lệ"));
            verify(productRepository, never()).save(any(Product.class));
        }
    }
}
