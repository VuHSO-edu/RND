package com.heritage.platform.security;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class SimpleRateLimiterTest {

    @Test
    @DisplayName("Cho phép các yêu cầu trong ngưỡng và chặn khi vượt ngưỡng rate limit")
    void shouldAllowWithinLimitAndBlockWhenExceeded() {
        SimpleRateLimiter rateLimiter = new SimpleRateLimiter();
        String key = "test:127.0.0.1";
        int maxRequests = 3;
        long windowMillis = 1000;

        assertTrue(rateLimiter.tryAcquire(key, maxRequests, windowMillis));
        assertTrue(rateLimiter.tryAcquire(key, maxRequests, windowMillis));
        assertTrue(rateLimiter.tryAcquire(key, maxRequests, windowMillis));

        // Request thứ 4 vượt quá giới hạn 3
        assertFalse(rateLimiter.tryAcquire(key, maxRequests, windowMillis));
    }

    @Test
    @DisplayName("Tự động mở lại hạn ngạch sau khi cửa sổ thời gian trôi qua")
    void shouldResetLimitAfterWindowExpires() throws InterruptedException {
        SimpleRateLimiter rateLimiter = new SimpleRateLimiter();
        String key = "test:window-reset";
        int maxRequests = 1;
        long windowMillis = 100; // 100ms

        assertTrue(rateLimiter.tryAcquire(key, maxRequests, windowMillis));
        assertFalse(rateLimiter.tryAcquire(key, maxRequests, windowMillis));

        Thread.sleep(120);

        // Đã qua 100ms -> cho phép tiếp tục
        assertTrue(rateLimiter.tryAcquire(key, maxRequests, windowMillis));
    }
}
