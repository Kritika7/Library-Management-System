package com.library.service;

import com.library.config.LibraryProperties;
import com.library.dto.request.IssueBookRequest;
import com.library.dto.response.TransactionResponse;
import com.library.entity.Book;
import com.library.entity.BookTransaction;
import com.library.entity.Member;
import com.library.enums.MemberStatus;
import com.library.enums.TransactionStatus;
import com.library.exception.BusinessRuleException;
import com.library.exception.ResourceNotFoundException;
import com.library.mapper.TransactionMapper;
import com.library.repository.BookTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private final BookTransactionRepository transactionRepository;
    private final BookService bookService;
    private final MemberService memberService;
    private final TransactionMapper transactionMapper;
    private final LibraryProperties libraryProperties;

    @Transactional
    public TransactionResponse issue(IssueBookRequest request) {
        Member member = memberService.findMember(request.memberId());
        if (member.getStatus() != MemberStatus.ACTIVE) {
            throw new BusinessRuleException("Only active members can borrow books");
        }

        Book book = bookService.findBook(request.bookId());
        if (book.getAvailableCopies() <= 0) {
            throw new BusinessRuleException("No copies available for this book");
        }

        boolean alreadyIssued = transactionRepository.existsByMemberIdAndBookIdAndStatusIn(
                member.getId(),
                book.getId(),
                List.of(TransactionStatus.ISSUED, TransactionStatus.OVERDUE));

        if (alreadyIssued) {
            throw new BusinessRuleException("Member already has this book issued");
        }

        book.setAvailableCopies(book.getAvailableCopies() - 1);

        LocalDateTime now = LocalDateTime.now();
        BookTransaction tx = BookTransaction.builder()
                .book(book)
                .member(member)
                .issuedAt(now)
                .dueDate(now.toLocalDate().plusDays(libraryProperties.defaultDueDays()))
                .status(TransactionStatus.ISSUED)
                .build();

        return transactionMapper.toResponse(transactionRepository.save(tx));
    }

    @Transactional
    public TransactionResponse returnBook(Long transactionId) {
        BookTransaction tx = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Transaction not found with id: " + transactionId));

        refreshOverdueStatus(tx);

        if (tx.getStatus() == TransactionStatus.RETURNED) {
            throw new BusinessRuleException("Book has already been returned");
        }

        tx.setReturnedAt(LocalDateTime.now());
        tx.setStatus(TransactionStatus.RETURNED);

        Book book = tx.getBook();
        if (book.getAvailableCopies() < book.getTotalCopies()) {
            book.setAvailableCopies(book.getAvailableCopies() + 1);
        }

        return transactionMapper.toResponse(transactionRepository.save(tx));
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> getHistory(Long memberId, Long bookId) {
        return transactionRepository.findHistory(memberId, bookId).stream()
                .peek(this::refreshOverdueStatus)
                .map(transactionMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> getOpenTransactions() {
        return transactionRepository.findAll().stream()
                .filter(t -> t.getStatus() == TransactionStatus.ISSUED
                        || t.getStatus() == TransactionStatus.OVERDUE)
                .peek(this::refreshOverdueStatus)
                .map(transactionMapper::toResponse)
                .toList();
    }

    private void refreshOverdueStatus(BookTransaction tx) {
        if (tx.getStatus() == TransactionStatus.ISSUED
                && tx.getDueDate().isBefore(LocalDate.now())) {
            tx.setStatus(TransactionStatus.OVERDUE);
        }
    }
}
