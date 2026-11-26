package com.unibank.document.repository;


import com.unibank.document.entity.DocumentMetadata;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DocumentMetadataRepository extends JpaRepository<DocumentMetadata, Long> {
    Optional<DocumentMetadata> findByIdAndUserId(Long id, Long userId);
}
