package com.library.mapper;

import com.library.dto.response.TransactionResponse;
import com.library.entity.BookTransaction;
import org.springframework.stereotype.Component;

@Component
public class TransactionMapper {

    public TransactionResponse toResponse(BookTransaction tx) {
        return new TransactionResponse(
                tx.getId(),
                tx.getBook().getId(),
                tx.getBook().getTitle(),
                tx.getBook().getIsbn(),
                tx.getMember().getId(),
                tx.getMember().getName(),
                tx.getMember().getEmail(),
                tx.getIssuedAt(),
                tx.getDueDate(),
                tx.getReturnedAt(),
                tx.getStatus());
    }
}
