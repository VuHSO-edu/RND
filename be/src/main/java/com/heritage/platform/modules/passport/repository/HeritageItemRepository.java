package com.heritage.platform.modules.passport.repository;

import com.heritage.platform.modules.passport.entity.HeritageItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface HeritageItemRepository extends JpaRepository<HeritageItem, Long> {
    Optional<HeritageItem> findByItemCode(String itemCode);
}
