package com.library.dto.response;

import com.library.enums.TransactionStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record TransactionResponse(
        Long id,
        Long bookId,
        String bookTitle,
        String bookIsbn,
        Long memberId,
        String memberName,
        String memberEmail,
        LocalDateTime issuedAt,
        LocalDate dueDate,
        LocalDateTime returnedAt,
        TransactionStatus status
) {
}
