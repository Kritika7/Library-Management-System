package com.library.dto.request;

import jakarta.validation.constraints.*;

public record BookUpdateRequest(
        @NotBlank(message = "Title is required")
        String title,

        @NotBlank(message = "Author is required")
        String author,

        String category,

        @Min(value = 0, message = "Total copies must be >= 0")
        int totalCopies,

        @Size(max = 50)
        String shelfLocation
) {
}
