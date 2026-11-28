package com.unibank.mockicici.repository;

import com.unibank.mockicici.entity.MockTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MockTransactionRepository extends JpaRepository<MockTransaction, Long> {
    List<MockTransaction> findByAccountIdOrderByTransactionTimeDesc(Long accountId);
}