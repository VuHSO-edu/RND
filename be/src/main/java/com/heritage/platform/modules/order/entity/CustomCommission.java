package com.heritage.platform.modules.order.entity;

import com.heritage.platform.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "custom_commissions")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomCommission extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "commission_code", nullable = false, unique = true, length = 50)
    private String commissionCode;

    @Column(name = "artisan_id")
    private Long artisanId;

    @Column(name = "artisan_name", length = 255)
    private String artisanName;

    @Column(name = "craft_village_name", length = 255)
    private String craftVillageName;

    @Column(name = "customer_id")
    private Long customerId;

    @Column(name = "customer_name", nullable = false, length = 255)
    private String customerName;

    @Column(name = "customer_phone", length = 50)
    private String customerPhone;

    @Column(name = "customer_email", length = 255)
    private String customerEmail;

    @Column(name = "title", nullable = false, length = 300)
    private String title;

    @Column(name = "material_preference", length = 255)
    private String materialPreference;

    @Column(name = "dimensions_requested", length = 255)
    private String dimensionsRequested;

    @Column(name = "inscription_text", length = 500)
    private String inscriptionText;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "reference_image_url", length = 1000)
    private String referenceImageUrl;

    @Column(name = "estimated_budget", precision = 15, scale = 2)
    private BigDecimal estimatedBudget;

    @Builder.Default
    @Column(name = "status", nullable = false, length = 50)
    private String status = "PENDING_QUOTE";
}
