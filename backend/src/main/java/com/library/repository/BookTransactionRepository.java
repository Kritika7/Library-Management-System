package com.library.repository;

import com.library.entity.BookTransaction;
import com.library.enums.TransactionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface BookTransactionRepository extends JpaRepository<BookTransaction, Long> {

    boolean existsByMemberIdAndBookIdAndStatusIn(
            Long memberId, Long bookId, List<TransactionStatus> statuses);

    List<BookTransaction> findByMemberIdOrderByIssuedAtDesc(Long memberId);

    List<BookTransaction> findByBookIdOrderByIssuedAtDesc(Long bookId);

    @Query("""
            SELECT t FROM BookTransaction t
            JOIN FETCH t.book
            JOIN FETCH t.member
            WHERE (:memberId IS NULL OR t.member.id = :memberId)
              AND (:bookId IS NULL OR t.book.id = :bookId)
            ORDER BY t.issuedAt DESC
            """)
    List<BookTransaction> findHistory(
            @Param("memberId") Long memberId,
            @Param("bookId") Long bookId);
}
