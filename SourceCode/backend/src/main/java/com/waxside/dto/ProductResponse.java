package com.waxside.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record ProductResponse(
        Long id,
        String artist,
        String title,
        String genre,
        BigDecimal price,
        Integer stock,
        Integer releaseYear,
        String pressing,
        String conditionGrade,
        String rpm,
        String catalogNumber,
        String description,
        String imageUrl,
        List<TrackDto> tracklist,
        LocalDateTime createdAt
) {
}
