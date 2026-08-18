package com.alphaxine.service;

import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

import java.nio.file.Path;

public interface DocumentStorageService {
    UUID storeDocument(MultipartFile file, String domain);
    UUID storeParseResult(UUID documentId, PDFParsingService.ParseResult parseResult, String templateId);
    Path getDocumentFileByRecordId(Long recordId);
    com.alphaxine.model.MdgDocumentUpload getDocumentUploadByRecordId(Long recordId);
}
