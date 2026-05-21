package com.library.service;

import com.library.dto.request.BookCreateRequest;
import com.library.dto.request.BookUpdateRequest;
import com.library.dto.response.BookResponse;
import com.library.entity.Book;
import com.library.exception.BusinessRuleException;
import com.library.exception.ResourceNotFoundException;
import com.library.mapper.BookMapper;
import com.library.repository.BookRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BookService {

    private final BookRepository bookRepository;
    private final BookMapper bookMapper;

    @Transactional
    public BookResponse create(BookCreateRequest request) {
        if (bookRepository.existsByIsbn(request.isbn().trim())) {
            throw new BusinessRuleException("ISBN already exists");
        }
        Book book = bookMapper.toEntity(request);
        return bookMapper.toResponse(bookRepository.save(book));
    }

    @Transactional
    public BookResponse update(Long id, BookUpdateRequest request) {
        Book book = findBook(id);
        try {
            bookMapper.updateEntity(book, request);
        } catch (IllegalArgumentException ex) {
            throw new BusinessRuleException(ex.getMessage());
        }
        return bookMapper.toResponse(bookRepository.save(book));
    }

    @Transactional
    public void delete(Long id) {
        Book book = findBook(id);
        int issued = book.getTotalCopies() - book.getAvailableCopies();
        if (issued > 0) {
            throw new BusinessRuleException(
                    "Cannot delete book with active issues. Return all copies first.");
        }
        book.setDeletedAt(LocalDateTime.now());
        bookRepository.save(book);
    }

    @Transactional(readOnly = true)
    public BookResponse getById(Long id) {
        return bookMapper.toResponse(findBook(id));
    }

    @Transactional(readOnly = true)
    public List<BookResponse> search(String q) {
        return bookRepository.search(q).stream()
                .map(bookMapper::toResponse)
                .toList();
    }

    public Book findBook(Long id) {
        return bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + id));
    }
}
