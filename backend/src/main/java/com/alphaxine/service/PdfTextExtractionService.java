package com.alphaxine.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

/**
 * Server-side PDF text extraction using Apache PDFBox.
 * Per SRS constraint 3.5 — all document parsing happens on the server, never in the browser.
 */
@Service
public class PdfTextExtractionService {

    /**
     * Extracts all readable text from a PDF file.
     * Returns an empty string if the PDF is image-only / scanned with no embedded text layer.
     */
    public String extractText(MultipartFile file) throws IOException {
        try (PDDocument document = Loader.loadPDF(file.getBytes())) {
            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setSortByPosition(true);
            return stripper.getText(document);
        }
    }
}
