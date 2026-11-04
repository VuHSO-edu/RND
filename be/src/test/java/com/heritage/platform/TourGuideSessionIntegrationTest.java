package com.heritage.platform;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.heritage.platform.modules.auth.dto.RegisterRequest;
import com.heritage.platform.modules.auth.service.AuthService;
import com.heritage.platform.modules.tourguide.dto.CreateGroupSessionRequest;
import com.heritage.platform.modules.tourguide.entity.GroupSession;
import com.heritage.platform.modules.tourguide.entity.TourGuideProfile;
import com.heritage.platform.modules.tourguide.repository.GroupSessionRepository;
import com.heritage.platform.modules.tourguide.repository.TourGuideProfileRepository;
import com.heritage.platform.modules.user.entity.User;
import com.heritage.platform.modules.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@DisplayName("Integration Test: Tour Guide & Group Session Flow")
class TourGuideSessionIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TourGuideProfileRepository tourGuideProfileRepository;

    @Autowired
    private GroupSessionRepository groupSessionRepository;

    @Autowired
    private AuthService authService;

    private User testGuideUser;
    private TourGuideProfile testGuideProfile;

    @BeforeEach
    void setUp() {
        String uniqueSuffix = String.valueOf(System.currentTimeMillis() % 100000);
        testGuideUser = User.builder()
                .username("guide_it_" + uniqueSuffix)
                .email("guide_it_" + uniqueSuffix + "@heritage.vn")
                .fullName("Trần Văn Hướng Dẫn")
                .phone("0987" + uniqueSuffix)
                .passwordHash("hashed_password")
                .role("ROLE_TOUR_GUIDE")
                .status("ACTIVE")
                .build();
        testGuideUser = userRepository.save(testGuideUser);

        testGuideProfile = TourGuideProfile.builder()
                .user(testGuideUser)
                .licenseNumber("HDV-IT-" + uniqueSuffix)
                .licenseType("INTERNATIONAL")
                .travelAgency("Heritage Travel")
                .spokenLanguages("vi,en,ja")
                .referralCode("HDV-TRAN-" + uniqueSuffix)
                .tier("BRONZE")
                .status("ACTIVE")
                .build();
        testGuideProfile = tourGuideProfileRepository.save(testGuideProfile);
    }

    @Test
    @DisplayName("End-to-End: HDV tạo phiên đoàn mới và du khách quét mã QR xem Public Landing")
    void testCreateSessionAndPublicLandingFlow() throws Exception {
        // 1. HDV gọi API tạo phiên đoàn mới
        CreateGroupSessionRequest createReq = CreateGroupSessionRequest.builder()
                .tourName("Đoàn du khách Nhật Bản khám phá Lụa Vạn Phúc")
                .visitorCount(18)
                .targetLanguage("ja")
                .activeHours(24)
                .notes("Đoàn JTB Travel xuất phát từ Hà Nội")
                .build();

        String responseBody = mockMvc.perform(post("/api/v1/guide/sessions")
                        .header("X-Tour-Guide-Id", testGuideProfile.getId())
                        .header("X-Dev-Role", "ROLE_TOUR_GUIDE")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.code").value("SUCCESS"))
                .andExpect(jsonPath("$.data.tourName").value("Đoàn du khách Nhật Bản khám phá Lụa Vạn Phúc"))
                .andExpect(jsonPath("$.data.visitorCount").value(18))
                .andExpect(jsonPath("$.data.targetLanguage").value("ja"))
                .andExpect(jsonPath("$.data.groupCode", startsWith("DOAN-")))
                .andExpect(jsonPath("$.data.status").value("ACTIVE"))
                .andReturn().getResponse().getContentAsString();

        String groupCode = objectMapper.readTree(responseBody).path("data").path("groupCode").asText();
        assertNotNull(groupCode);
        assertFalse(groupCode.isBlank());

        // 2. HDV xem danh sách phiên đoàn đang hoạt động
        mockMvc.perform(get("/api/v1/guide/sessions/active")
                        .header("X-Tour-Guide-Id", testGuideProfile.getId())
                        .header("X-Dev-Role", "ROLE_TOUR_GUIDE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(greaterThanOrEqualTo(1))))
                .andExpect(jsonPath("$.data[0].groupCode").value(groupCode));

        // 3. Khách du lịch quét mã QR vào trang công khai không cần Token
        mockMvc.perform(get("/api/v1/public/group-sessions/" + groupCode))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.groupCode").value(groupCode))
                .andExpect(jsonPath("$.data.tourName").value("Đoàn du khách Nhật Bản khám phá Lụa Vạn Phúc"))
                .andExpect(jsonPath("$.data.guideName").value("Trần Văn Hướng Dẫn"))
                .andExpect(jsonPath("$.data.targetLanguage").value("ja"))
                .andExpect(jsonPath("$.data.active").value(true))
                .andExpect(jsonPath("$.data.referralCode").value(testGuideProfile.getReferralCode()));
    }

    @Test
    @DisplayName("Self-service: Đăng ký tài khoản ROLE_TOUR_GUIDE tự động sinh TourGuideProfile")
    void testTourGuideSelfServiceRegistration() {
        String suffix = String.valueOf(System.currentTimeMillis() % 100000);
        RegisterRequest regReq = RegisterRequest.builder()
                .fullName("Lê Hướng Dẫn Viên")
                .email("guide_reg_" + suffix + "@heritage.vn")
                .password("Password123@")
                .phone("0977" + suffix)
                .role("ROLE_TOUR_GUIDE")
                .licenseNumber("THE-HDV-" + suffix)
                .licenseType("DOMESTIC")
                .travelAgency("Vietravel")
                .spokenLanguages("vi,en")
                .build();

        var authResp = authService.register(regReq);

        assertNotNull(authResp);
        assertEquals("ROLE_TOUR_GUIDE", authResp.getRole());
        assertNotNull(authResp.getTourGuideId());
        assertEquals("BRONZE", authResp.getTourGuideTier());
        assertNotNull(authResp.getReferralCode());

        // Kiểm tra trong DB
        var profileOpt = tourGuideProfileRepository.findById(authResp.getTourGuideId());
        assertTrue(profileOpt.isPresent());
        assertEquals("THE-HDV-" + suffix, profileOpt.get().getLicenseNumber());
    }

    @Test
    @DisplayName("Bảo mật: Từ chối truy cập API quản lý đoàn khi không có quyền ROLE_TOUR_GUIDE")
    void testAccessDeniedForNonTourGuide() throws Exception {
        CreateGroupSessionRequest createReq = CreateGroupSessionRequest.builder()
                .tourName("Đoàn trái phép")
                .build();

        mockMvc.perform(post("/api/v1/guide/sessions")
                        .header("X-Dev-Role", "ROLE_CUSTOMER")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createReq)))
                .andExpect(status().isForbidden());
    }
}
