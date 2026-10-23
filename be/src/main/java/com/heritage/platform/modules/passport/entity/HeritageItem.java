package com.heritage.platform.modules.passport.entity;

import com.heritage.platform.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.locationtech.jts.geom.PrecisionModel;

import java.math.BigDecimal;

@Entity
@Table(name = "heritage_items")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HeritageItem extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "item_code", nullable = false, unique = true, length = 64)
    private String itemCode;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "material_type", length = 50)
    private String materialType;

    @Column(precision = 15, scale = 2)
    private BigDecimal price;

    @Column(name = "model_3d_url", length = 500)
    private String model3dUrl;

    @Column(name = "model_3d_file_size")
    private Long model3dFileSize;

    @Column(name = "village_id")
    private Long villageId;

    @Column(name = "artisan_id")
    private Long artisanId;

    private Double latitude;

    private Double longitude;

    @com.fasterxml.jackson.annotation.JsonIgnore
    @Column(name = "location")
    private Point location; // Tọa độ PostGIS WGS84 (SRID 4326)

    @Column(nullable = false, length = 30)
    @Builder.Default
    private String status = "PUBLISHED";

    @PrePersist
    @PreUpdate
    public void syncGeometryCoordinates() {
        if (latitude != null && longitude != null) {
            GeometryFactory factory = new GeometryFactory(new PrecisionModel(), 4326);
            this.location = factory.createPoint(new Coordinate(longitude, latitude));
        }
    }
}
