package com.waxside.dto;

import java.math.BigDecimal;

public record OrderItemResponse(
        Long productId,
        String artist,
        String title,
        String imageUrl,
        Integer quantity,
        BigDecimal unitPrice,
        BigDecimal lineTotal
) {
}
