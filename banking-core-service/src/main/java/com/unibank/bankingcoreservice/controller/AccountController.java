package com.unibank.bankingcoreservice.controller;

import com.unibank.bankingcoreservice.client.dto.ApiResponse;
import com.unibank.bankingcoreservice.dto.*;
import com.unibank.bankingcoreservice.service.AccountService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
public class AccountController {

    private static final Logger log = LoggerFactory.getLogger(AccountController.class);
    private final AccountService accountService;

    @PostMapping("/link")
    public ResponseEntity<ApiResponse<LinkedAccountResponse>> linkAccount(@Valid @RequestBody LinkAccountRequest request) {
        log.info("Linking account: bankCode={}, customerRef={}, userId={}",
                request.getBankCode(), request.getCustomerRef(), request.getUserId());
        LinkedAccountResponse result = accountService.linkAccount(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(result, "Account linked successfully"));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<LinkedAccountResponse>>> listAccounts(@RequestParam Long userId) {
        return ResponseEntity.ok(ApiResponse.success(accountService.listAccounts(userId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<LinkedAccountResponse>> getAccount(@PathVariable Long id, @RequestParam Long userId) {
        return ResponseEntity.ok(ApiResponse.success(accountService.getAccount(id, userId)));
    }

    @GetMapping("/{id}/balance")
    public ResponseEntity<ApiResponse<AccountBalanceResponse>> getBalance(@PathVariable Long id, @RequestParam Long userId) {
        log.info("Balance requested: accountId={}, userId={}", id, userId);
        return ResponseEntity.ok(ApiResponse.success(accountService.getBalance(id, userId)));
    }

    @GetMapping("/{id}/transactions")
    public ResponseEntity<ApiResponse<List<AccountTransactionResponse>>> getTransactions(@PathVariable Long id, @RequestParam Long userId) {
        return ResponseEntity.ok(ApiResponse.success(accountService.getTransactions(id, userId)));
    }
}