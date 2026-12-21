package com.waxside.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
        Long id,
        String orderNumber,
        LocalDateTime createdAt,
        String status,
        BigDecimal totalAmount,
        int itemCount,
        String shippingAddress,
        List<OrderItemResponse> items
) {
}
