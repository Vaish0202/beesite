package com.unibank.document.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

// Named DocumentMetadata (not Document) to avoid confusion with java.awt.Document
// and to make clear this row is metadata only — actual file bytes live on disk
// (or S3 later), never in this table.
@Entity
@Table(name = "documents")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DocumentMetadata {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "request_type")
    private String requestType; // e.g. "FD_CLOSURE", "ACCOUNT_CLOSURE", "KYC" — free text, no other service validates this today

    @Column(name = "request_id")
    private String requestId; // ID of the related resource in another service, stored as String for the same reason as audit-service

    @Column(name = "document_type", nullable = false)
    private String documentType; // e.g. "PAN_CARD", "AADHAAR", "CANCELLED_CHEQUE"

    @Column(name = "file_name", nullable = false)
    private String fileName;

    @Column(name = "file_url", nullable = false)
    private String fileUrl; // local path today; becomes an S3 URL later without changing this column

    @Column(name = "storage_provider", nullable = false)
    @Builder.Default
    private String storageProvider = "LOCAL"; // LOCAL today, S3 later

    @Column(nullable = false)
    @Builder.Default
    private String status = "UPLOADED";

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}