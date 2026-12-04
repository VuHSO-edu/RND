package com.heritage.platform.modules.product.entity;

import com.heritage.platform.common.entity.BaseEntity;
import com.heritage.platform.modules.artisan.entity.ArtisanProfile;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "products", indexes = {
        @Index(name = "idx_products_status_deleted", columnList = "status, is_deleted"),
        @Index(name = "idx_products_cat_status_deleted", columnList = "category_id, status, is_deleted"),
        @Index(name = "idx_products_sku_code", columnList = "sku_code"),
        @Index(name = "idx_products_artisan_id", columnList = "artisan_id"),
        @Index(name = "idx_products_village_id", columnList = "craft_village_id")
})
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Product extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @com.fasterxml.jackson.annotation.JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "user"})
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "artisan_id", nullable = false)
    private ArtisanProfile artisan;

    @com.fasterxml.jackson.annotation.JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "villageAdmin"})
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "craft_village_id")
    private com.heritage.platform.modules.village.entity.CraftVillage craftVillage;

    @Column(name = "sku_code", length = 50)
    private String skuCode; // Mã SKU mẫu mã (vd: BT-LBR-001)

    @Column(nullable = false, length = 255)
    private String name;

    @Column(nullable = false, unique = true, length = 280)
    private String slug;

    @Column(name = "category_id", nullable = false)
    private Integer categoryId; // Bảng chủ §2.3.1: 1 GOM_SU, 2 LUA_TO_TAM, 3 SON_MAI, 4 MOC_DIEU_KHAC, 5 DO_DONG, 6 MAY_TRE_DAN, 7 NON_LA, 8 TRANH_DAN_GIAN

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "material_info", nullable = false, columnDefinition = "TEXT")
    private String materialInfo;

    @Column(name = "artisan_story", columnDefinition = "TEXT")
    private String artisanStory; // Câu chuyện làm nghề / Voice-to-text tự sự

    @Column(name = "creation_process_video_url")
    private String creationProcessVideoUrl;

    @Column(length = 100)
    private String dimensions;

    @Column(name = "weight_gram")
    private Integer weightGram;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal price;

    @Column(name = "stock_quantity", nullable = false)
    @Builder.Default
    private Integer stockQuantity = 1;

    @Column(name = "is_unique_artwork", nullable = false)
    @Builder.Default
    private Boolean isUniqueArtwork = false;

    @Column(name = "model_3d_url")
    private String model3dUrl; // File .glb / .gltf nén Draco <= 15MB

    @Column(name = "image_url")
    private String imageUrl;

    @Column(name = "artisan_voice_audio_url", length = 500)
    private String artisanVoiceAudioUrl; // Đường dẫn file âm thanh tự sự gốc trên MinIO

    @Column(name = "submission_mode", length = 30)
    @Builder.Default
    private String submissionMode = "STANDARD"; // STANDARD, VOICE_ASSISTED

    @com.fasterxml.jackson.annotation.JsonIgnore
    @Column(name = "workshop_location")
    private org.locationtech.jts.geom.Point workshopLocation; // Tọa độ PostGIS xưởng chế tác WGS84

    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;

    @Column(nullable = false, length = 30)
    @Builder.Default
    private String status = "PUBLISHED"; // DRAFT, PENDING_APPROVAL, APPROVED, REJECTED, PUBLISHED
}
