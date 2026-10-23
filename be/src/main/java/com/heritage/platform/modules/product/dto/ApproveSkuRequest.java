package com.heritage.platform.modules.product.dto;

import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApproveSkuRequest {

    private Boolean approved;

    private String status;

    private String action;

    private String rejectionReason;

    public boolean isApprovedAction() {
        if (approved != null) {
            return approved;
        }
        if (status != null) {
            return "APPROVED".equalsIgnoreCase(status) || "PUBLISHED".equalsIgnoreCase(status) || "APPROVE".equalsIgnoreCase(status);
        }
        if (action != null) {
            return "APPROVE".equalsIgnoreCase(action) || "APPROVED".equalsIgnoreCase(action);
        }
        return true;
    }
}
