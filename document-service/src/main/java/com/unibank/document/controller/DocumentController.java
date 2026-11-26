package com.unibank.document.controller;

import com.unibank.document.dto.DocumentResponse;
import com.unibank.document.service.DocumentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
public class DocumentController {

    private final DocumentService documentService;

    @PostMapping(value = "/upload", consumes = "multipart/form-data")
    public ResponseEntity<DocumentResponse> upload(
            @RequestParam Long userId,
            @RequestParam(required = false) String requestType,
            @RequestParam(required = false) String requestId,
            @RequestParam String documentType,
            @RequestParam("file") MultipartFile file) {
        DocumentResponse response = documentService.upload(userId, requestType, requestId, documentType, file);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{id}")
    public DocumentResponse get(@PathVariable Long id, @RequestParam Long userId) {
        return documentService.get(id, userId);
    }
}