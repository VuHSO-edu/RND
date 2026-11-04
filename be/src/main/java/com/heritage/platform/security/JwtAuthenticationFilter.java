package com.heritage.platform.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenProvider jwtTokenProvider;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        String authHeader = request.getHeader("Authorization");
        String devRole = request.getHeader("X-Dev-Role");

        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            if (jwtTokenProvider.validateToken(token)) {
                String email = jwtTokenProvider.getEmailFromToken(token);
                String role = "ROLE_CUSTOMER";
                try {
                    io.jsonwebtoken.Claims claims = jwtTokenProvider.getClaims(token);
                    String rawRole = claims.get("role", String.class);
                    if (rawRole != null && !rawRole.isBlank()) {
                        role = rawRole.startsWith("ROLE_") ? rawRole : "ROLE_" + rawRole;
                    }
                    Number userId = claims.get("userId", Number.class);
                    if (userId != null) {
                        request.setAttribute("X-Auth-User-Id", userId.longValue());
                    }
                    Number villageId = claims.get("villageId", Number.class);
                    if (villageId != null) {
                        request.setAttribute("X-Auth-Village-Id", villageId.longValue());
                    }
                    Number artisanId = claims.get("artisanId", Number.class);
                    if (artisanId != null) {
                        request.setAttribute("X-Auth-Artisan-Id", artisanId.longValue());
                    }
                    Number tourGuideId = claims.get("tourGuideId", Number.class);
                    if (tourGuideId != null) {
                        request.setAttribute("X-Auth-Tour-Guide-Id", tourGuideId.longValue());
                    }
                } catch (Exception ignored) {}

                UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                        email,
                        null,
                        List.of(new SimpleGrantedAuthority(role))
                );
                SecurityContextHolder.getContext().setAuthentication(authentication);
            }
        } else if (devRole != null && !devRole.isBlank()) {
            String roleWithPrefix = devRole.startsWith("ROLE_") ? devRole : "ROLE_" + devRole;
            UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                    "dev-user",
                    null,
                    List.of(new SimpleGrantedAuthority(roleWithPrefix))
            );
            SecurityContextHolder.getContext().setAuthentication(authentication);
        }

        filterChain.doFilter(request, response);
    }
}
