package com.library.controller;

import com.library.dto.request.IssueBookRequest;
import com.library.dto.response.TransactionResponse;
import com.library.service.TransactionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @PostMapping("/issue")
    public ResponseEntity<TransactionResponse> issue(@Valid @RequestBody IssueBookRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(transactionService.issue(request));
    }

    @PostMapping("/{id}/return")
    public TransactionResponse returnBook(@PathVariable Long id) {
        return transactionService.returnBook(id);
    }

    @GetMapping
    public List<TransactionResponse> history(
            @RequestParam(required = false) Long memberId,
            @RequestParam(required = false) Long bookId) {
        return transactionService.getHistory(memberId, bookId);
    }

    @GetMapping("/open")
    public List<TransactionResponse> openTransactions() {
        return transactionService.getOpenTransactions();
    }
}
