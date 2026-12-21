package com.waxside.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AnswerRequest(
        @NotBlank(message = "Answer cannot be empty")
        @Size(min = 2, max = 2000, message = "Answer must be 2-2000 characters") String answer
) {
}
