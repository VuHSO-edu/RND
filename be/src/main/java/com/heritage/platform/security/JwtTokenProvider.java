package com.heritage.platform.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Component
public class JwtTokenProvider {

    @Value("${heritage.jwt.secret}")
    private String jwtSecret;

    @Value("${heritage.jwt.expiration-ms}")
    private long jwtExpirationMs;

    public SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
    }

    public Claims getClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public String getRoleFromToken(String token) {
        return getClaims(token).get("role", String.class);
    }

    public Long getUserIdFromToken(String token) {
        Number num = getClaims(token).get("userId", Number.class);
        return num != null ? num.longValue() : null;
    }

    public Long getVillageIdFromToken(String token) {
        Number num = getClaims(token).get("villageId", Number.class);
        return num != null ? num.longValue() : null;
    }

    public Long getArtisanIdFromToken(String token) {
        Number num = getClaims(token).get("artisanId", Number.class);
        return num != null ? num.longValue() : null;
    }

    public Long getTourGuideIdFromToken(String token) {
        Number num = getClaims(token).get("tourGuideId", Number.class);
        return num != null ? num.longValue() : null;
    }

    public String generateToken(String email, String role) {
        return generateToken(null, email, role, null, null, null);
    }

    public String generateToken(Long userId, String email, String role, Long villageId, Long artisanId) {
        return generateToken(userId, email, role, villageId, artisanId, null);
    }

    public String generateToken(Long userId, String email, String role, Long villageId, Long artisanId, Long tourGuideId) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + jwtExpirationMs);

        var builder = Jwts.builder()
                .subject(email)
                .claim("role", role)
                .issuedAt(now)
                .expiration(expiryDate);

        if (userId != null) {
            builder.claim("userId", userId);
        }
        if (villageId != null) {
            builder.claim("villageId", villageId);
        }
        if (artisanId != null) {
            builder.claim("artisanId", artisanId);
        }
        if (tourGuideId != null) {
            builder.claim("tourGuideId", tourGuideId);
        }

        return builder
                .signWith(getSigningKey())
                .compact();
    }

    public String getEmailFromToken(String token) {
        return getClaims(token).getSubject();
    }

    public boolean validateToken(String token) {
        try {
            Jwts.parser().verifyWith(getSigningKey()).build().parseSignedClaims(token);
            return true;
        } catch (Exception ex) {
            return false;
        }
    }
}
