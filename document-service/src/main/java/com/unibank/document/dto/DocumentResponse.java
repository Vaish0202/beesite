package com.unibank.document.dto;

import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DocumentResponse {
    private Long id;
    private Long userId;
    private String requestType;
    private String requestId;
    private String documentType;
    private String fileName;
    private String storageProvider;
    private String status;
    private LocalDateTime createdAt;
    // Deliberately NOT returning fileUrl/fileUrl's raw local path in the API
    // response — exposing server filesystem paths is an unnecessary
    // information leak. A real download endpoint (streaming file bytes)
    // is a reasonable future addition once auth/roles are wired through
    // api-gateway, so we know who's allowed to download what.
}