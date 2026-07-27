package com.alphaxine.service;

import com.alphaxine.dto.TemplateFieldDTO;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellType;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.usermodel.WorkbookFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class TemplateExtractionService {

    private static final List<String> COMMON_KEYWORDS = Arrays.asList(
            "qty", "quantity", "description", "material", "price", "cost", "unit", "amount", 
            "total", "subtotal", "tax", "date", "invoice", "order", "supplier", "vendor", "name", "part", "item", "number"
    );

    public List<TemplateFieldDTO> extractFields(MultipartFile file) throws Exception {
        String filename = file.getOriginalFilename();
        if (filename == null) return new ArrayList<>();
        
        filename = filename.toLowerCase();
        List<TemplateFieldDTO> fields = new ArrayList<>();

        if (filename.endsWith(".pdf")) {
            fields = extractFromPdf(file);
        } else if (filename.endsWith(".xlsx") || filename.endsWith(".xls")) {
            fields = extractFromExcel(file);
        } else if (filename.endsWith(".csv")) {
            // Can be added if needed, fallback to text parsing
            fields = extractFromPdf(file);
        }
        
        return fields;
    }

    private List<TemplateFieldDTO> extractFromExcel(MultipartFile file) throws Exception {
        List<TemplateFieldDTO> fields = new ArrayList<>();
        Set<String> uniqueNames = new HashSet<>();

        try (InputStream is = file.getInputStream(); Workbook workbook = WorkbookFactory.create(is)) {
            Sheet sheet = workbook.getSheetAt(0);
            
            // Find the header row by looking for the row with the most string cells in the first 20 rows
            Row headerRow = null;
            int maxCells = 0;
            
            for (int i = 0; i <= Math.min(20, sheet.getLastRowNum()); i++) {
                Row row = sheet.getRow(i);
                if (row == null) continue;
                
                int cellCount = 0;
                for (int j = 0; j < row.getLastCellNum(); j++) {
                    Cell cell = row.getCell(j);
                    if (cell != null && cell.getCellType() == CellType.STRING && !cell.getStringCellValue().trim().isEmpty()) {
                        cellCount++;
                    }
                }
                
                if (cellCount > maxCells) {
                    maxCells = cellCount;
                    headerRow = row;
                }
            }
            
            if (headerRow != null) {
                for (int j = 0; j < headerRow.getLastCellNum(); j++) {
                    Cell cell = headerRow.getCell(j);
                    if (cell == null) continue;

                    String cellValue = "";
                    if (cell.getCellType() == CellType.STRING) {
                        cellValue = cell.getStringCellValue().trim();
                    } else if (cell.getCellType() == CellType.NUMERIC) {
                        cellValue = String.valueOf(cell.getNumericCellValue());
                    }
                    
                    // Clean up asterisks and extra spaces
                    cellValue = cellValue.replace("*", "").trim();
                    
                    if (!cellValue.isEmpty() && !uniqueNames.contains(cellValue.toLowerCase())) {
                        fields.add(createFieldDTO(cellValue));
                        uniqueNames.add(cellValue.toLowerCase());
                    }
                }
            }
        }
        return fields;
    }

    private List<TemplateFieldDTO> extractFromPdf(MultipartFile file) throws Exception {
        String text;
        try (PDDocument document = Loader.loadPDF(file.getBytes())) {
            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setSortByPosition(true);
            text = stripper.getText(document);
        }
        
        return parseTextForFields(text);
    }

    private List<TemplateFieldDTO> parseTextForFields(String text) {
        List<TemplateFieldDTO> fields = new ArrayList<>();
        Set<String> uniqueNames = new HashSet<>();
        
        String[] lines = text.split("\n");
        Pattern explicitPattern = Pattern.compile("^([A-Za-z0-9\\s/]+)[:\\-]");
        Pattern titleCasePattern = Pattern.compile("^[A-Z][A-Za-z]*(\\s+[A-Z][A-Za-z]*)*$");

        for (String line : lines) {
            line = line.trim();
            if (line.length() < 3) continue;
            
            // TABLE HEADER DETECTION
            // PDFTextStripper usually separates table columns with multiple spaces.
            String[] potentialColumns = line.split("  +");
            if (potentialColumns.length >= 3) {
                for (String col : potentialColumns) {
                    col = col.trim().replaceAll("[^A-Za-z0-9\\s/\\(\\)\\.-]", ""); // clean up
                    if (col.length() > 2 && col.length() < 35) {
                        addFieldIfNotExists(fields, uniqueNames, col);
                    }
                }
                continue; // Processed as a table header row
            }
            
            String fieldName = null;
            Matcher explicitMatch = explicitPattern.matcher(line);
            
            if (explicitMatch.find() && explicitMatch.group(1).trim().length() > 2) {
                fieldName = explicitMatch.group(1).trim();
            } else if (line.split("\\s+").length <= 4 && titleCasePattern.matcher(line).matches()) {
                fieldName = line.trim();
            } else {
                String lowerLine = line.toLowerCase();
                if (line.length() < 30 && COMMON_KEYWORDS.stream().anyMatch(lowerLine::contains)) {
                    fieldName = line.replaceAll("[^A-Za-z0-9\\s]$", "").trim();
                }
            }
            
            if (fieldName != null && fieldName.length() > 2 && fieldName.length() < 35) {
                addFieldIfNotExists(fields, uniqueNames, fieldName);
            }
        }
        return fields;
    }
    
    private void addFieldIfNotExists(List<TemplateFieldDTO> fields, Set<String> uniqueNames, String fieldName) {
        fieldName = fieldName.replaceAll("\\s+", " ").trim();
        if (!uniqueNames.contains(fieldName.toLowerCase())) {
            fields.add(createFieldDTO(fieldName));
            uniqueNames.add(fieldName.toLowerCase());
        }
    }
    
    private TemplateFieldDTO createFieldDTO(String fieldName) {
        TemplateFieldDTO field = new TemplateFieldDTO();
        field.setFieldName(fieldName);
        field.setIsRequired(false);
        
        String lowerName = fieldName.toLowerCase();
        if (lowerName.contains("date")) {
            field.setDataType("DATE");
        } else if (lowerName.contains("qty") || lowerName.contains("quantity") || lowerName.contains("number") || lowerName.contains("count") || lowerName.contains("#")) {
            field.setDataType("INTEGER");
        } else if (lowerName.contains("price") || lowerName.contains("cost") || lowerName.contains("amount") || lowerName.contains("total") || lowerName.contains("tax") || lowerName.contains("subtotal")) {
            field.setDataType("DECIMAL");
        } else {
            field.setDataType("STRING");
        }
        
        return field;
    }
}
