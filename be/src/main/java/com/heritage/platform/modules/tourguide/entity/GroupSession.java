package com.heritage.platform.modules.tourguide.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.heritage.platform.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "group_sessions")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GroupSession extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "user"})
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tour_guide_id", nullable = false)
    private TourGuideProfile tourGuide;

    @Column(name = "group_code", nullable = false, unique = true, length = 64)
    private String groupCode;

    @Column(name = "tour_name", nullable = false, length = 255)
    private String tourName;

    @Column(name = "visitor_count", nullable = false)
    @Builder.Default
    private Integer visitorCount = 1;

    @Column(name = "target_language", nullable = false, length = 10)
    @Builder.Default
    private String targetLanguage = "en";

    @Column(name = "active_from", nullable = false)
    private Instant activeFrom;

    @Column(name = "active_to", nullable = false)
    private Instant activeTo;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "qr_code_url", length = 500)
    private String qrCodeUrl;

    @Column(nullable = false, length = 30)
    @Builder.Default
    private String status = "ACTIVE"; // ACTIVE, COMPLETED, EXPIRED
}
