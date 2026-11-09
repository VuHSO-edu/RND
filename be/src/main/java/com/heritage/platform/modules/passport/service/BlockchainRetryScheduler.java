package com.heritage.platform.modules.passport.service;

import com.heritage.platform.modules.passport.entity.ProductBatch;
import com.heritage.platform.modules.passport.repository.ProductBatchRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class BlockchainRetryScheduler {

    private final ProductBatchRepository batchRepository;
    private final MerkleBlockchainService merkleBlockchainService;

    /**
     * Tự động quét và thử lại các lô sản phẩm đang bị treo ở trạng thái RETRY_PENDING
     * Chạy định kỳ mỗi 5 phút (300.000 ms)
     */
    @Scheduled(fixedDelay = 300_000, initialDelay = 60_000)
    @Transactional
    public void retryPendingBatches() {
        List<ProductBatch> pendingBatches = batchRepository.findAll().stream()
                .filter(b -> "RETRY_PENDING".equals(b.getOnchainStatus()) && (b.getRetryCount() == null || b.getRetryCount() < 5))
                .toList();

        if (pendingBatches.isEmpty()) {
            return;
        }

        log.info("[BLOCKCHAIN_RETRY_CRON] Phát hiện {} lô sản phẩm đang chờ thử lại On-chain", pendingBatches.size());

        for (ProductBatch batch : pendingBatches) {
            try {
                int currentRetry = batch.getRetryCount() != null ? batch.getRetryCount() : 0;
                batch.setRetryCount(currentRetry + 1);
                batch.setLastRetryAt(Instant.now());
                batchRepository.saveAndFlush(batch);

                log.info("[BLOCKCHAIN_RETRY_ATTEMPT] Thử lại gửi On-chain lần {} cho lô: {}", batch.getRetryCount(), batch.getBatchCode());
                merkleBlockchainService.processBatchOnchainAsync(batch.getId());

            } catch (Exception e) {
                log.error("[BLOCKCHAIN_RETRY_ERR] Lỗi khi thử lại cho lô {}: {}", batch.getBatchCode(), e.getMessage());
            }
        }
    }
}
