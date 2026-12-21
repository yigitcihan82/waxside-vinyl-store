package com.waxside.dto;

import java.time.LocalDateTime;

public record QuestionResponse(
        Long id,
        Long productId,
        String productArtist,
        String productTitle,
        String askedBy,
        String question,
        String answer,
        String status,
        LocalDateTime createdAt,
        LocalDateTime answeredAt
) {
}
