package com.heritage.platform.modules.product;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.heritage.platform.modules.product.controller.ArtisanProductController;
import com.heritage.platform.modules.product.dto.QuickSubmitProductRequest;
import com.heritage.platform.modules.product.entity.Product;
import com.heritage.platform.modules.product.service.ProductService;
import com.heritage.platform.modules.user.repository.UserRepository;
import com.heritage.platform.security.JwtTokenProvider;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ArtisanProductController.class)
@AutoConfigureMockMvc(addFilters = false)
class ArtisanProductControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ProductService productService;

    @MockBean
    private UserRepository userRepository;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private com.heritage.platform.security.SimpleRateLimiter rateLimiter;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("POST /api/v1/artisans/products/quick-submit - Thành công khi gửi đầy đủ thông tin")
    void shouldQuickSubmitProductSuccessfully() throws Exception {
        QuickSubmitProductRequest request = QuickSubmitProductRequest.builder()
                .name("Chóe Men Rạn Cổ")
                .categoryId(1)
                .materialInfo("Đất sét Trúc Thôn, men tro trấu")
                .price(new BigDecimal("12500000.00"))
                .artisanStory("Kỹ thuật phục chế men rạn tam thái thế kỷ 18")
                .artisanVoiceAudioUrl("http://localhost:9000/heritage-media/voices/choe.mp3")
                .imageUrl("http://localhost:9000/heritage-media/images/choe.webp")
                .latitude(20.9781)
                .longitude(105.9125)
                .build();

        Product createdProduct = Product.builder()
                .id(99L)
                .name("Chóe Men Rạn Cổ")
                .price(new BigDecimal("12500000.00"))
                .submissionMode("VOICE_ASSISTED")
                .status("PENDING_APPROVAL")
                .build();

        when(rateLimiter.tryAcquire(any(), eq(15), eq(60000L))).thenReturn(true);

        when(productService.quickSubmitProduct(eq(10L), any(QuickSubmitProductRequest.class)))
                .thenReturn(createdProduct);

        mockMvc.perform(post("/api/v1/artisans/products/quick-submit")
                        .header("X-User-Id", "10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value(99))
                .andExpect(jsonPath("$.data.submissionMode").value("VOICE_ASSISTED"))
                .andExpect(jsonPath("$.message").value("Nộp sản phẩm độc bản thành công, đang chờ thẩm định"));
    }

    @Test
    @DisplayName("POST /api/v1/artisans/products/quick-submit - Báo lỗi 400 khi thiếu tên hoặc giá")
    void shouldFailValidationWhenMissingNameOrPrice() throws Exception {
        QuickSubmitProductRequest invalidRequest = QuickSubmitProductRequest.builder()
                .name("") // Rỗng
                .price(null) // Thiếu giá
                .build();

        mockMvc.perform(post("/api/v1/artisans/products/quick-submit")
                        .header("X-User-Id", "10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalidRequest)))
                .andExpect(status().isBadRequest());
    }
}

