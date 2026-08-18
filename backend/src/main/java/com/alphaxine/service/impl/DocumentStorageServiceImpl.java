package com.alphaxine.service.impl;

import com.alphaxine.model.MdgDocumentUpload;
import com.alphaxine.model.MdgUploadParseResult;
import com.alphaxine.repository.MdgDocumentUploadRepository;
import com.alphaxine.repository.MdgUploadParseResultRepository;
import com.alphaxine.repository.MdgAutofillSessionRepository;
import com.alphaxine.model.MdgAutofillSession;
import com.alphaxine.service.DocumentStorageService;
import com.alphaxine.service.PDFParsingService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class DocumentStorageServiceImpl implements DocumentStorageService {

    private final MdgDocumentUploadRepository documentUploadRepository;
    private final MdgUploadParseResultRepository uploadParseResultRepository;
    private final MdgAutofillSessionRepository autofillSessionRepository;
    private final ObjectMapper objectMapper;

    @Value("${pdf.parsing.temp-dir:C:/Users/SUBHANKAR/.gemini/antigravity-ide/scratch/pdf-parser}")
    private String tempDir;

    @Override
    public UUID storeDocument(MultipartFile file, String domain) {
        UUID docId = UUID.randomUUID();
        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf("."));
        }
        String storedFilename = docId.toString() + extension;

        try {
            // Ensure directory exists
            File dir = new File(tempDir);
            if (!dir.exists()) {
                dir.mkdirs();
            }
            
            // Save file
            Path targetPath = Paths.get(tempDir).resolve(storedFilename);
            Files.write(targetPath, file.getBytes());
            log.info("Saved uploaded file to: {}", targetPath);

            MdgDocumentUpload upload = MdgDocumentUpload.builder()
                    .documentId(docId)
                    .originalFilename(originalFilename)
                    .storedFilename(storedFilename)
                    .fileSize(file.getSize())
                    .mimeType(file.getContentType())
                    .domain(domain)
                    .uploadStatus("COMPLETED")
                    .uploadedBy("System User")
                    .processedAt(LocalDateTime.now())
                    .build();

            MdgDocumentUpload savedUpload = documentUploadRepository.save(upload);
            return savedUpload.getDocumentId();
        } catch (IOException e) {
            log.error("Failed to store uploaded file", e);
            MdgDocumentUpload upload = MdgDocumentUpload.builder()
                    .documentId(docId)
                    .originalFilename(originalFilename)
                    .storedFilename(storedFilename)
                    .fileSize(file.getSize())
                    .mimeType(file.getContentType())
                    .domain(domain)
                    .uploadStatus("FAILED")
                    .uploadedBy("System User")
                    .errorMessage(e.getMessage())
                    .build();
            documentUploadRepository.save(upload);
            throw new RuntimeException("Failed to store document: " + e.getMessage(), e);
        }
    }

    @Override
    public UUID storeParseResult(UUID documentId, PDFParsingService.ParseResult parseResult, String templateId) {
        UUID parseId = UUID.randomUUID();
        try {
            String jsonRaw = objectMapper.writeValueAsString(parseResult.getExtractedData());
            MdgUploadParseResult result = MdgUploadParseResult.builder()
                    .parseId(parseId)
                    .documentId(documentId)
                    .domain(parseResult.getDomain())
                    .templateId(templateId)
                    .fieldsExtracted(parseResult.getFieldsExtracted())
                    .fieldsMapped(parseResult.getFieldsMapped())
                    .fieldsManual(parseResult.getFieldsManual())
                    .ocrConfidence(parseResult.getConfidenceScore())
                    .parseStatus(parseResult.getParseStatus())
                    .rawExtractedData(jsonRaw)
                    .errorDetails(parseResult.getErrorMessage())
                    .build();

            MdgUploadParseResult savedResult = uploadParseResultRepository.save(result);
            return savedResult.getParseId();
        } catch (Exception e) {
            log.error("Failed to store parse result", e);
            throw new RuntimeException("Failed to store parse result: " + e.getMessage(), e);
        }
    }

    @Override
    public Path getDocumentFileByRecordId(Long recordId) {
        MdgAutofillSession session = autofillSessionRepository.findFirstByRecordId(recordId).orElse(null);
        if (session == null) return null;
        
        MdgUploadParseResult parseResult = uploadParseResultRepository.findById(session.getParseId()).orElse(null);
        if (parseResult == null) return null;
        
        MdgDocumentUpload docUpload = documentUploadRepository.findById(parseResult.getDocumentId()).orElse(null);
        if (docUpload == null) return null;
        
        Path targetPath = Paths.get(tempDir).resolve(docUpload.getStoredFilename());
        if (!Files.exists(targetPath)) return null;
        
        return targetPath;
    }

    @Override
    public MdgDocumentUpload getDocumentUploadByRecordId(Long recordId) {
        MdgAutofillSession session = autofillSessionRepository.findFirstByRecordId(recordId).orElse(null);
        if (session == null) return null;
        
        MdgUploadParseResult parseResult = uploadParseResultRepository.findById(session.getParseId()).orElse(null);
        if (parseResult == null) return null;
        
        return documentUploadRepository.findById(parseResult.getDocumentId()).orElse(null);
    }
}
