package com.library.dto.response;

import java.time.LocalDateTime;

public record BookResponse(
        Long id,
        String title,
        String author,
        String isbn,
        String category,
        int totalCopies,
        int availableCopies,
        String shelfLocation,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
