package com.waxside.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record TrackDto(
        @NotBlank(message = "Track title is required") @Size(max = 150) String title,
        @Size(max = 10) String duration
) {
}
