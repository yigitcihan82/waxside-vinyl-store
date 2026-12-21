package com.waxside.dto;

public record AdminStatsResponse(long products, long lowStock, long outOfStock, long pendingQuestions, long orders) {
}
