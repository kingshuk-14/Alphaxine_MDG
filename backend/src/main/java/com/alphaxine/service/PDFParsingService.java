package com.alphaxine.service;

import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.io.File;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.awt.image.BufferedImage;
import org.apache.pdfbox.rendering.PDFRenderer;
import net.sourceforge.tess4j.Tesseract;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Slf4j
@Service
public class PDFParsingService {

    @Value("${pdf.parsing.ocr.confidence-threshold:0.85}")
    private double confidenceThreshold;

    @Value("${pdf.parsing.temp-dir:C:/Users/SUBHANKAR/.gemini/antigravity-ide/scratch/pdf-parser}")
    private String tempDir;

    private static final Map<String, Pattern> FIELD_PATTERNS = new HashMap<>();

    static {
        // BOM field patterns
        FIELD_PATTERNS.put("materialNumber", Pattern.compile("(?:Material Number|Material#?)\\s*[:]?\\s*(\\S+)", Pattern.CASE_INSENSITIVE));
        FIELD_PATTERNS.put("materialDescription", Pattern.compile("(?:Material Description|Description)\\s*[:]?\\s*(.+?)(?:\\n|$)", Pattern.CASE_INSENSITIVE));
        FIELD_PATTERNS.put("baseQuantity", Pattern.compile("(?:Base Quantity|Quantity)\\s*[:]?\\s*(\\d+(?:\\.\\d+)?)", Pattern.CASE_INSENSITIVE));
        FIELD_PATTERNS.put("unitOfMeasure", Pattern.compile("(?:UoM|Unit of Measure)\\s*[:]?\\s*(\\w+)", Pattern.CASE_INSENSITIVE));
        FIELD_PATTERNS.put("changeReason", Pattern.compile("(?:Change Reason|Reason)\\s*[:]?\\s*(.+?)(?:\\n|$)", Pattern.CASE_INSENSITIVE));
        FIELD_PATTERNS.put("priority", Pattern.compile("(?:Priority)\\s*[:]?\\s*(LOW|MEDIUM|HIGH|CRITICAL)", Pattern.CASE_INSENSITIVE));
        
        // Component patterns
        FIELD_PATTERNS.put("componentNumber", Pattern.compile("(?:Component|Part)\\s*(\\d+)\\s*[:]?\\s*(\\S+)", Pattern.CASE_INSENSITIVE));
        FIELD_PATTERNS.put("componentDescription", Pattern.compile("(?:Desc|Description)[\\s:]+(.+?)(?:\\n|$)", Pattern.CASE_INSENSITIVE));
        FIELD_PATTERNS.put("componentQuantity", Pattern.compile("(?:Qty|Quantity)\\s*(\\d+(?:\\.\\d+)?)", Pattern.CASE_INSENSITIVE));
    }

    private static final Pattern COMPONENT_PATTERN = Pattern.compile(
        "(\\d+)\\s+([A-Z0-9-]+)\\s+(.+?)\\s+(\\d+(?:\\.\\d+)?)\\s+(\\w+)",
        Pattern.MULTILINE
    );

    /**
     * Parse PDF document and extract structured data
     */
    public ParseResult parsePDF(MultipartFile file, String domain) throws Exception {
        log.info("Parsing document: {}, domain: {}", file.getOriginalFilename(), domain);
        
        ParseResult result = new ParseResult();
        result.setDomain(domain);
        result.setOriginalFilename(file.getOriginalFilename());
        result.setFileSize(file.getSize());
        
        String filename = file.getOriginalFilename() != null ? file.getOriginalFilename().toLowerCase() : "";
        
        try {
            String text = null;
            
            if (filename.endsWith(".pdf")) {
                try (InputStream inputStream = file.getInputStream();
                     PDDocument document = PDDocument.load(inputStream)) {
                    
                    PDFTextStripper stripper = new PDFTextStripper();
                    text = stripper.getText(document);
                    
                    log.debug("Extracted text length: {} characters", text != null ? text.length() : 0);
                    
                    if (text == null || text.trim().length() < 100) {
                        text = performOCR(document);
                        log.info("Extracted text length after OCR fallback: {} characters", text.length());
                    }
                }
            } else if (filename.endsWith(".csv") || filename.endsWith(".txt")) {
                text = new String(file.getBytes(), java.nio.charset.StandardCharsets.UTF_8);
                log.debug("Extracted text from CSV/TXT, length: {}", text.length());
            } else {
                // Unsupported for extraction, return empty string so it passes through without crashing
                log.info("File type not supported for text extraction, bypassing extraction.");
                text = "";
            }
            
            // Extract fields based on domain
            Map<String, ExtractedField> extractedFields = extractFields(text, domain);
            
            result.setFieldsExtracted(extractedFields.size());
            result.setExtractedData(extractedFields);
            
            // Calculate confidence scores
            calculateConfidenceScores(result);
            
            // Map to target wizard fields
            Map<String, Object> mappedData = mapToWizardFields(extractedFields, domain);
            result.setMappedData(mappedData);
            
            int mappedCount = (int) mappedData.values().stream()
                .filter(v -> v != null && !(v instanceof String && ((String)v).isEmpty()))
                .count();
            result.setFieldsMapped(mappedCount);
            result.setFieldsManual(extractedFields.size() - mappedCount);
            
            result.setParseStatus("COMPLETED");
            result.setConfidenceScore(calculateOverallConfidence(extractedFields));
            
            log.info("Document parsing completed: {} fields extracted, {} mapped", 
                result.getFieldsExtracted(), result.getFieldsMapped());
                
            return result;
        } catch (Exception e) {
            log.error("Failed to parse document", e);
            result.setParseStatus("FAILED");
            result.setErrorMessage(e.getMessage());
            throw e;
        }
    }
    
    private Map<String, ExtractedField> extractFields(String text, String domain) {
        Map<String, ExtractedField> fields = new LinkedHashMap<>();
        String remainingText = text;
        
        for (Map.Entry<String, Pattern> entry : FIELD_PATTERNS.entrySet()) {
            String fieldName = entry.getKey();
            Pattern pattern = entry.getValue();
            Matcher matcher = pattern.matcher(text);
            
            if (matcher.find()) {
                String value = matcher.group(1).trim();
                ExtractedField field = new ExtractedField();
                field.setFieldName(fieldName);
                field.setExtractedValue(value);
                field.setConfidence(calculateFieldConfidence(value, fieldName));
                fields.put(fieldName, field);
                
                remainingText = pattern.matcher(remainingText).replaceAll("");
            }
        }
        
        // Extract component list (multiple occurrences)
        List<Map<String, String>> components = extractComponents(text);
        if (!components.isEmpty()) {
            ExtractedField componentsField = new ExtractedField();
            componentsField.setFieldName("components");
            componentsField.setExtractedValue(components);
            componentsField.setConfidence(0.9);
            fields.put("components", componentsField);
            
            remainingText = COMPONENT_PATTERN.matcher(remainingText).replaceAll("");
        }
        
        String unrecognized = remainingText.replaceAll("(?m)^\\s+$", "").replaceAll("\\n+", "\n").trim();
        if (!unrecognized.isEmpty()) {
            ExtractedField unrecognizedField = new ExtractedField();
            unrecognizedField.setFieldName("unrecognizedNotes");
            unrecognizedField.setExtractedValue(unrecognized);
            unrecognizedField.setConfidence(1.0);
            fields.put("unrecognizedNotes", unrecognizedField);
        }
        
        return fields;
    }
    
    private List<Map<String, String>> extractComponents(String text) {
        List<Map<String, String>> components = new ArrayList<>();
        
        Matcher matcher = COMPONENT_PATTERN.matcher(text);
        while (matcher.find()) {
            Map<String, String> component = new HashMap<>();
            component.put("itemNumber", matcher.group(1));
            component.put("componentNumber", matcher.group(2));
            component.put("description", matcher.group(3).trim());
            component.put("quantity", matcher.group(4));
            component.put("unitOfMeasure", matcher.group(5));
            components.add(component);
        }
        
        return components;
    }
    
    private double calculateFieldConfidence(String value, String fieldName) {
        // Calculate confidence based on value quality
        if (value == null || value.isEmpty()) return 0.0;
        
        double confidence = 0.9; // Base confidence
        
        // Check for common OCR errors
        if (value.matches(".*[^a-zA-Z0-9\\s\\-_,.].*")) {
            confidence -= 0.1; // Suspicious characters
        }
        
        // Check field-specific rules
        if (fieldName.equals("materialNumber") && value.matches("[A-Z0-9]{8,}")) {
            confidence = 0.95; // High confidence for valid material numbers
        }
        
        if (fieldName.equals("priority") && 
            !value.matches("(?i)LOW|MEDIUM|HIGH|CRITICAL")) {
            confidence = 0.5; // Low confidence for invalid priority
        }
        
        return Math.max(0.0, Math.min(1.0, confidence));
    }
    
    private void calculateConfidenceScores(ParseResult result) {
        double totalConfidence = 0.0;
        int lowConfidenceCount = 0;
        
        for (ExtractedField field : result.getExtractedData().values()) {
            totalConfidence += field.getConfidence();
            if (field.getConfidence() < confidenceThreshold) {
                lowConfidenceCount++;
                field.setRequiresReview(true);
            }
        }
        
        result.setLowConfidenceFields(lowConfidenceCount);
        result.setAverageConfidence(
            result.getFieldsExtracted() > 0 ? 
            totalConfidence / result.getFieldsExtracted() : 0.0
        );
    }
    
    private double calculateOverallConfidence(Map<String, ExtractedField> fields) {
        return fields.values().stream()
            .mapToDouble(ExtractedField::getConfidence)
            .average()
            .orElse(0.0);
    }
    
    private Map<String, Object> mapToWizardFields(Map<String, ExtractedField> extractedData, String domain) {
        Map<String, Object> mappedData = new LinkedHashMap<>();
        
        switch (domain.toUpperCase()) {
            case "BOM":
                mapBOMFields(extractedData, mappedData);
                break;
            case "MATERIAL":
                mapMaterialFields(extractedData, mappedData);
                break;
            case "VENDOR":
                mapVendorFields(extractedData, mappedData);
                break;
        }
        
        return mappedData;
    }
    
    private void mapBOMFields(Map<String, ExtractedField> extracted, Map<String, Object> mapped) {
        // Stage 1: General Data
        if (extracted.containsKey("materialNumber")) {
            mapped.put("materialNumber", extracted.get("materialNumber").getExtractedValue());
        }
        if (extracted.containsKey("materialDescription")) {
            mapped.put("description", extracted.get("materialDescription").getExtractedValue());
        }
        if (extracted.containsKey("baseQuantity")) {
            mapped.put("baseQuantity", Double.valueOf(String.valueOf(extracted.get("baseQuantity").getExtractedValue())));
        }
        if (extracted.containsKey("unitOfMeasure")) {
            mapped.put("unitOfMeasure", extracted.get("unitOfMeasure").getExtractedValue());
        }
        
        // Stage 2: Reason for Changes
        if (extracted.containsKey("changeReason")) {
            mapped.put("reason", extracted.get("changeReason").getExtractedValue());
        }
        if (extracted.containsKey("priority")) {
            mapped.put("priority", String.valueOf(extracted.get("priority").getExtractedValue()).toUpperCase());
        }
        
        // Stage 3: Components
        if (extracted.containsKey("components")) {
            mapped.put("components", extracted.get("components").getExtractedValue());
        }
        
        if (extracted.containsKey("unrecognizedNotes")) {
            mapped.put("unrecognizedNotes", extracted.get("unrecognizedNotes").getExtractedValue());
        }
    }
    
    private void mapMaterialFields(Map<String, ExtractedField> extracted, Map<String, Object> mapped) {
        // Similar mapping for material domain
        if (extracted.containsKey("materialNumber")) {
            mapped.put("materialNumber", extracted.get("materialNumber").getExtractedValue());
        }
        if (extracted.containsKey("materialDescription")) {
            mapped.put("description", extracted.get("materialDescription").getExtractedValue());
        }
        // Add more material-specific mappings
    }
    
    private void mapVendorFields(Map<String, ExtractedField> extracted, Map<String, Object> mapped) {
        // Similar mapping for vendor domain
        // Add vendor-specific field mappings
    }

    private String prepareTessDataFolder() {
        String path = tempDir + "/tessdata";
        File folder = new File(path);
        if (!folder.exists()) {
            folder.mkdirs();
        }
        File engFile = new File(folder, "eng.traineddata");
        if (!engFile.exists()) {
            log.info("Downloading eng.traineddata OCR model file...");
            try {
                java.net.URL url = new java.net.URL("https://github.com/tesseract-ocr/tessdata_fast/raw/main/eng.traineddata");
                try (InputStream in = url.openStream()) {
                    Files.copy(in, engFile.toPath(), StandardCopyOption.REPLACE_EXISTING);
                }
                log.info("Downloaded eng.traineddata successfully.");
            } catch (Exception e) {
                log.error("Failed to download eng.traineddata dynamically", e);
            }
        }
        return folder.getAbsolutePath();
    }

    private String performOCR(PDDocument document) {
        log.info("Running OCR on document because standard text extraction returned insufficient content");
        try {
            String tessdataPath = prepareTessDataFolder();
            Tesseract tesseract = new Tesseract();
            tesseract.setDatapath(tessdataPath);
            tesseract.setLanguage("eng");
            
            PDFRenderer pdfRenderer = new PDFRenderer(document);
            StringBuilder sb = new StringBuilder();
            
            for (int page = 0; page < document.getNumberOfPages(); page++) {
                log.info("OCR processing page {} of {}", page + 1, document.getNumberOfPages());
                BufferedImage bim = pdfRenderer.renderImageWithDPI(page, 150);
                String pageText = tesseract.doOCR(bim);
                sb.append(pageText).append("\n");
            }
            
            return sb.toString();
        } catch (Exception e) {
            log.error("OCR parsing failed", e);
            return "";
        }
    }
    
    // Inner classes for parse results
    public static class ParseResult {
        private String domain;
        private String originalFilename;
        private long fileSize;
        private int fieldsExtracted;
        private int fieldsMapped;
        private int fieldsManual;
        private int lowConfidenceFields;
        private double averageConfidence;
        private double confidenceScore;
        private String parseStatus;
        private String errorMessage;
        private Map<String, ExtractedField> extractedData;
        private Map<String, Object> mappedData;
        
        // Getters and setters
        public String getDomain() { return domain; }
        public void setDomain(String domain) { this.domain = domain; }
        
        public String getOriginalFilename() { return originalFilename; }
        public void setOriginalFilename(String originalFilename) { this.originalFilename = originalFilename; }
        
        public long getFileSize() { return fileSize; }
        public void setFileSize(long fileSize) { this.fileSize = fileSize; }
        
        public int getFieldsExtracted() { return fieldsExtracted; }
        public void setFieldsExtracted(int fieldsExtracted) { this.fieldsExtracted = fieldsExtracted; }
        
        public int getFieldsMapped() { return fieldsMapped; }
        public void setFieldsMapped(int fieldsMapped) { this.fieldsMapped = fieldsMapped; }
        
        public int getFieldsManual() { return fieldsManual; }
        public void setFieldsManual(int fieldsManual) { this.fieldsManual = fieldsManual; }
        
        public int getLowConfidenceFields() { return lowConfidenceFields; }
        public void setLowConfidenceFields(int lowConfidenceFields) { this.lowConfidenceFields = lowConfidenceFields; }
        
        public double getAverageConfidence() { return averageConfidence; }
        public void setAverageConfidence(double averageConfidence) { this.averageConfidence = averageConfidence; }
        
        public double getConfidenceScore() { return confidenceScore; }
        public void setConfidenceScore(double confidenceScore) { this.confidenceScore = confidenceScore; }
        
        public String getParseStatus() { return parseStatus; }
        public void setParseStatus(String parseStatus) { this.parseStatus = parseStatus; }
        
        public String getErrorMessage() { return errorMessage; }
        public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }
        
        public Map<String, ExtractedField> getExtractedData() { return extractedData; }
        public void setExtractedData(Map<String, ExtractedField> extractedData) { this.extractedData = extractedData; }
        
        public Map<String, Object> getMappedData() { return mappedData; }
        public void setMappedData(Map<String, Object> mappedData) { this.mappedData = mappedData; }
    }
    
    public static class ExtractedField {
        private String fieldName;
        private Object extractedValue;
        private double confidence;
        private boolean requiresReview;
        
        public String getFieldName() { return fieldName; }
        public void setFieldName(String fieldName) { this.fieldName = fieldName; }
        
        public Object getExtractedValue() { return extractedValue; }
        public void setExtractedValue(Object extractedValue) { this.extractedValue = extractedValue; }
        
        public double getConfidence() { return confidence; }
        public void setConfidence(double confidence) { this.confidence = confidence; }
        
        public boolean isRequiresReview() { return requiresReview; }
        public void setRequiresReview(boolean requiresReview) { this.requiresReview = requiresReview; }
    }
}
