package com.heritage.platform.modules.order.repository;

import com.heritage.platform.modules.order.entity.CustomCommission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CustomCommissionRepository extends JpaRepository<CustomCommission, Long> {

    List<CustomCommission> findByArtisanIdOrderByCreatedAtDesc(Long artisanId);

    List<CustomCommission> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
}
