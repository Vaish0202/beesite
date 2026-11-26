package com.unibank.document.service;

import com.unibank.document.dto.DocumentResponse;
import com.unibank.document.entity.DocumentMetadata;
import com.unibank.document.exception.ApiException;
import com.unibank.document.repository.DocumentMetadataRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DocumentService {

    // Small allow-list — enough to prove the concept without letting anything
    // through. Real virus scanning / stricter MIME sniffing is out of scope
    // for MVP but worth a mention in your security documentation later.
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("pdf", "jpg", "jpeg", "png");
    private static final long MAX_FILE_SIZE_BYTES = 5L * 1024 * 1024; // 5 MB

    private final DocumentMetadataRepository documentMetadataRepository;

    @Value("${document.storage.local-path}")
    private String localStoragePath;

    public DocumentResponse upload(
            Long userId, String requestType, String requestId, String documentType, MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new ApiException("File is required", HttpStatus.BAD_REQUEST);
        }
        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new ApiException("File exceeds maximum allowed size of 5MB", HttpStatus.BAD_REQUEST);
        }

        String originalName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "unnamed";
        String extension = getExtension(originalName);
        if (!ALLOWED_EXTENSIONS.contains(extension.toLowerCase())) {
            throw new ApiException("Unsupported file type: ." + extension, HttpStatus.BAD_REQUEST);
        }

        try {
            Path storageDir = Paths.get(localStoragePath, String.valueOf(userId));
            Files.createDirectories(storageDir);

            // Store under a random name on disk — never trust or reuse the
            // client-supplied filename for the actual stored path, to avoid
            // path traversal and filename-collision issues. The original
            // name is kept in the DB for display purposes only.
            String storedFileName = UUID.randomUUID() + "." + extension;
            Path targetPath = storageDir.resolve(storedFileName);
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

            DocumentMetadata metadata = DocumentMetadata.builder()
                    .userId(userId)
                    .requestType(requestType)
                    .requestId(requestId)
                    .documentType(documentType)
                    .fileName(originalName)
                    .fileUrl(targetPath.toString())
                    .storageProvider("LOCAL")
                    .status("UPLOADED")
                    .build();

            DocumentMetadata saved = documentMetadataRepository.save(metadata);
            return toResponse(saved);

        } catch (IOException e) {
            throw new ApiException("Failed to store document: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    public DocumentResponse get(Long id, Long userId) {
        DocumentMetadata metadata = documentMetadataRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ApiException("Document not found or access denied", HttpStatus.NOT_FOUND));
        return toResponse(metadata);
    }

    private String getExtension(String fileName) {
        int dotIndex = fileName.lastIndexOf('.');
        return dotIndex >= 0 ? fileName.substring(dotIndex + 1) : "";
    }

    private DocumentResponse toResponse(DocumentMetadata d) {
        return DocumentResponse.builder()
                .id(d.getId())
                .userId(d.getUserId())
                .requestType(d.getRequestType())
                .requestId(d.getRequestId())
                .documentType(d.getDocumentType())
                .fileName(d.getFileName())
                .storageProvider(d.getStorageProvider())
                .status(d.getStatus())
                .createdAt(d.getCreatedAt())
                .build();
    }
}