package com.alphaxine.service;

import com.alphaxine.model.BomTemplateField;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Maps raw OCR-extracted text to BOM template fields.
 *
 * Strategy (no external API, no AI model — pure Java):
 *   1. Parse the extracted text into candidate "label: value" or "label  value" pairs.
 *   2. For each template field, find the best-matching candidate label using
 *      normalized Levenshtein distance (a classic, dependency-free fuzzy match algorithm).
 *   3. Accept matches above a confidence threshold; leave the rest unmatched.
 */
@Service
public class FieldMappingService {

    // Matches lines like "Part Number: ABC123" or "Part Number - ABC123"
    private static final Pattern LABEL_VALUE_COLON = Pattern.compile("^\\s*([A-Za-z][A-Za-z0-9 /_-]{1,60}?)\\s*[:\\-]\\s*(.+?)\\s*$");

    // Matches lines like "Part Number     ABC123" (2+ spaces or a tab separating label from value)
    private static final Pattern LABEL_VALUE_SPACED = Pattern.compile("^\\s*([A-Za-z][A-Za-z0-9 /_-]{1,40}?)\\s{2,}([^\\s].*?)\\s*$");

    private static final int MIN_CONFIDENCE_TO_ACCEPT = 55; // 0-100 scale

    public static class FieldMatchResult {
        public BomTemplateField field;
        public String matchedLabel;
        public String extractedValue;
        public int confidence;
    }

    /**
     * Parses raw text into label/value candidate pairs.
     */
    public List<String[]> extractCandidatePairs(String rawText) {
        List<String[]> pairs = new ArrayList<>();
        if (rawText == null || rawText.isBlank()) return pairs;

        String[] lines = rawText.split("\\r?\\n");
        for (String line : lines) {
            if (line == null || line.isBlank()) continue;

            Matcher m1 = LABEL_VALUE_COLON.matcher(line);
            if (m1.matches()) {
                pairs.add(new String[]{ m1.group(1).trim(), m1.group(2).trim() });
                continue;
            }

            Matcher m2 = LABEL_VALUE_SPACED.matcher(line);
            if (m2.matches()) {
                pairs.add(new String[]{ m2.group(1).trim(), m2.group(2).trim() });
            }
        }
        return pairs;
    }

    /**
     * For each template field, find the best matching candidate pair by label similarity.
     * Returns one FieldMatchResult per template field (matched or not).
     */
    public List<FieldMatchResult> mapFieldsToValues(List<BomTemplateField> templateFields, String rawText) {
        List<String[]> candidates = extractCandidatePairs(rawText);
        List<FieldMatchResult> results = new ArrayList<>();

        for (BomTemplateField field : templateFields) {
            FieldMatchResult best = new FieldMatchResult();
            best.field = field;
            best.confidence = 0;

            for (String[] candidate : candidates) {
                int score = similarityScore(field.getFieldName(), candidate[0]);
                if (score > best.confidence) {
                    best.confidence = score;
                    best.matchedLabel = candidate[0];
                    best.extractedValue = candidate[1];
                }
            }

            // Only keep the match if it clears the minimum confidence bar
            if (best.confidence < MIN_CONFIDENCE_TO_ACCEPT) {
                best.matchedLabel = null;
                best.extractedValue = null;
            }

            results.add(best);
        }

        return results;
    }

    /**
     * Normalized similarity score between two strings, 0 (no match) to 100 (identical).
     * Based on Levenshtein edit distance normalized by the longer string's length.
     */
    private int similarityScore(String a, String b) {
        if (a == null || b == null) return 0;
        String normA = normalize(a);
        String normB = normalize(b);

        if (normA.isEmpty() || normB.isEmpty()) return 0;
        if (normA.equals(normB)) return 100;

        // Bonus: exact substring match (e.g. field "Quantity" inside label "Total Quantity")
        if (normB.contains(normA) || normA.contains(normB)) {
            int shorter = Math.min(normA.length(), normB.length());
            int longer = Math.max(normA.length(), normB.length());
            return Math.min(95, 70 + (shorter * 25 / longer));
        }

        int distance = levenshteinDistance(normA, normB);
        int maxLen = Math.max(normA.length(), normB.length());
        double similarity = 1.0 - ((double) distance / maxLen);
        return (int) Math.round(similarity * 100);
    }

    private String normalize(String s) {
        return s.toLowerCase()
                .replaceAll("[^a-z0-9]", "")
                .trim();
    }

    private int levenshteinDistance(String a, String b) {
        int[][] dp = new int[a.length() + 1][b.length() + 1];

        for (int i = 0; i <= a.length(); i++) dp[i][0] = i;
        for (int j = 0; j <= b.length(); j++) dp[0][j] = j;

        for (int i = 1; i <= a.length(); i++) {
            for (int j = 1; j <= b.length(); j++) {
                int cost = (a.charAt(i - 1) == b.charAt(j - 1)) ? 0 : 1;
                dp[i][j] = Math.min(
                        Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1),
                        dp[i - 1][j - 1] + cost
                );
            }
        }
        return dp[a.length()][b.length()];
    }
}