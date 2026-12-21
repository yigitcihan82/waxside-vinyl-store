package com.waxside.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.util.List;

public record ProductRequest(
        @NotBlank(message = "Artist is required") @Size(max = 100) String artist,
        @NotBlank(message = "Album title is required") @Size(max = 150) String title,
        @NotBlank(message = "Genre is required")
        @Pattern(regexp = "RAP|RNB", message = "Genre must be RAP or RNB") String genre,
        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.01", message = "Price must be greater than 0")
        @DecimalMax(value = "9999.99", message = "Price is too high") BigDecimal price,
        @NotNull(message = "Stock is required")
        @Min(value = 0, message = "Stock cannot be negative")
        @Max(value = 10000, message = "Stock is too high") Integer stock,
        @NotNull(message = "Release year is required")
        @Min(value = 1948, message = "Vinyl LPs started in 1948")
        @Max(value = 2100, message = "Release year is not valid") Integer releaseYear,
        @NotBlank(message = "Pressing type is required") @Size(max = 40) String pressing,
        @NotBlank(message = "Condition is required") @Size(max = 40) String conditionGrade,
        @NotBlank(message = "RPM is required") @Size(max = 15) String rpm,
        @Size(max = 30) String catalogNumber,
        @Size(max = 4000, message = "Description is too long") String description,
        @Size(max = 300) String imageUrl,
        @Valid List<TrackDto> tracklist
) {
}
