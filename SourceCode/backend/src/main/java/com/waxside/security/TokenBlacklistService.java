package com.waxside.security;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * JWTs are stateless, so "logout" stores the token id until it would have expired.
 * Any request carrying a revoked token is treated as anonymous.
 */
@Service
public class TokenBlacklistService {

    private final Map<String, Long> revoked = new ConcurrentHashMap<>();

    public void revoke(String tokenId, long expiresAtMillis) {
        revoked.put(tokenId, expiresAtMillis);
    }

    public boolean isRevoked(String tokenId) {
        return tokenId != null && revoked.containsKey(tokenId);
    }

    @Scheduled(fixedDelay = 600_000)
    public void purgeExpired() {
        long now = System.currentTimeMillis();
        revoked.values().removeIf(exp -> exp < now);
    }
}
