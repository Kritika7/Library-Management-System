package com.library.mapper;

import com.library.dto.request.BookCreateRequest;
import com.library.dto.request.BookUpdateRequest;
import com.library.dto.response.BookResponse;
import com.library.entity.Book;
import org.springframework.stereotype.Component;

@Component
public class BookMapper {

    public Book toEntity(BookCreateRequest request) {
        return Book.builder()
                .title(request.title().trim())
                .author(request.author().trim())
                .isbn(request.isbn().trim())
                .category(trimOrNull(request.category()))
                .totalCopies(request.totalCopies())
                .availableCopies(request.totalCopies())
                .shelfLocation(trimOrNull(request.shelfLocation()))
                .build();
    }

    public void updateEntity(Book book, BookUpdateRequest request) {
        int issued = book.getTotalCopies() - book.getAvailableCopies();

        book.setTitle(request.title().trim());
        book.setAuthor(request.author().trim());
        book.setCategory(trimOrNull(request.category()));
        book.setShelfLocation(trimOrNull(request.shelfLocation()));
        book.setTotalCopies(request.totalCopies());

        int newAvailable = request.totalCopies() - issued;
        if (newAvailable < 0) {
            throw new IllegalArgumentException(
                    "Total copies cannot be less than currently issued copies (" + issued + ")");
        }
        book.setAvailableCopies(newAvailable);
    }

    public BookResponse toResponse(Book book) {
        return new BookResponse(
                book.getId(),
                book.getTitle(),
                book.getAuthor(),
                book.getIsbn(),
                book.getCategory(),
                book.getTotalCopies(),
                book.getAvailableCopies(),
                book.getShelfLocation(),
                book.getCreatedAt(),
                book.getUpdatedAt());
    }

    private String trimOrNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
