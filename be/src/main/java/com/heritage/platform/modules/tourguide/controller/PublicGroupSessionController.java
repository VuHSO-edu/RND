package com.heritage.platform.modules.tourguide.controller;

import com.heritage.platform.common.response.ApiResponse;
import com.heritage.platform.modules.tourguide.dto.GroupSessionPublicDto;
import com.heritage.platform.modules.tourguide.service.GroupSessionService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/public/group-sessions")
@RequiredArgsConstructor
public class PublicGroupSessionController {

    private final GroupSessionService groupSessionService;

    /**
     * Tra cứu thông tin công khai phiên đoàn khi du khách quét mã QR (/g/:groupCode)
     */
    @GetMapping("/{groupCode}")
    public ApiResponse<GroupSessionPublicDto> getPublicSession(@PathVariable String groupCode) {
        GroupSessionPublicDto dto = groupSessionService.getPublicSessionInfo(groupCode);
        return ApiResponse.ok(dto, "Lấy thông tin phiên đoàn thành công");
    }
}
