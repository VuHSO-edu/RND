package com.heritage.platform.security;

import org.springframework.stereotype.Component;

import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * In-Memory sliding-window rate limiter hỗ trợ bảo vệ API endpoints
 * chống lại brute-force attacks (đặc biệt là Auth Login, Register, và Verification endpoints).
 */
@Component
public class SimpleRateLimiter {

    private static class RequestCounter {
        final AtomicInteger count = new AtomicInteger(0);
        volatile long windowStartTime = System.currentTimeMillis();
    }

    private final ConcurrentHashMap<String, RequestCounter> store = new ConcurrentHashMap<>();

    /**
     * Kiểm tra xem một key (ví dụ: "login:IP" hoặc "api:userId") có vượt quá giới hạn yêu cầu hay không.
     *
     * @param key            Khóa định danh (IP hoặc User/Resource Key)
     * @param maxRequests    Số lượng request tối đa cho phép trong cửa sổ
     * @param windowMillis   Thời gian của cửa sổ (mili-giây)
     * @return true nếu còn trong giới hạn cho phép; false nếu đã bị rate-limited
     */
    public boolean tryAcquire(String key, int maxRequests, long windowMillis) {
        long now = System.currentTimeMillis();
        RequestCounter counter = store.computeIfAbsent(key, k -> new RequestCounter());

        synchronized (counter) {
            if (now - counter.windowStartTime > windowMillis) {
                counter.count.set(0);
                counter.windowStartTime = now;
            }

            if (counter.count.get() < maxRequests) {
                counter.count.incrementAndGet();
                return true;
            } else {
                return false;
            }
        }
    }

    /**
     * Dọn dẹp các key quá hạn trong bộ nhớ đệm
     */
    public void cleanup(long expirationMillis) {
        long now = System.currentTimeMillis();
        store.entrySet().removeIf(entry -> now - entry.getValue().windowStartTime > expirationMillis);
    }
}
