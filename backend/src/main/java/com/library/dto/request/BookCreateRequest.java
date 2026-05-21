package com.library.dto.request;

import jakarta.validation.constraints.*;

public record BookCreateRequest(
        @NotBlank(message = "Title is required")
        String title,

        @NotBlank(message = "Author is required")
        String author,

        @NotBlank(message = "ISBN is required")
        @Size(max = 20, message = "ISBN must be at most 20 characters")
        String isbn,

        String category,

        @Min(value = 0, message = "Total copies must be >= 0")
        int totalCopies,

        @Size(max = 50, message = "Shelf location must be at most 50 characters")
        String shelfLocation
) {
}
