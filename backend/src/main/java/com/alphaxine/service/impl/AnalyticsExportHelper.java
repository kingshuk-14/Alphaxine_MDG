package com.alphaxine.service.impl;

import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.*;
import org.apache.poi.ss.util.CellRangeAddress;
import org.apache.poi.xddf.usermodel.chart.*;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts.FontName;

import java.io.ByteArrayOutputStream;
import java.util.List;
import java.util.Map;
import java.awt.Color;

public class AnalyticsExportHelper {

    public static byte[] generateExcel(Map<String, Object> data) throws Exception {
        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            
            // Helper Styles
            CellStyle headerStyle = workbook.createCellStyle();
            headerStyle.setFillForegroundColor(IndexedColors.GREY_25_PERCENT.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerStyle.setFont(headerFont);
            headerStyle.setBorderBottom(BorderStyle.THIN);
            headerStyle.setBorderTop(BorderStyle.THIN);
            headerStyle.setBorderRight(BorderStyle.THIN);
            headerStyle.setBorderLeft(BorderStyle.THIN);

            CellStyle dataStyle = workbook.createCellStyle();
            dataStyle.setBorderBottom(BorderStyle.THIN);
            dataStyle.setBorderTop(BorderStyle.THIN);
            dataStyle.setBorderRight(BorderStyle.THIN);
            dataStyle.setBorderLeft(BorderStyle.THIN);

            // ================== KPIs ==================
            Sheet kpiSheet = workbook.createSheet("KPIs");
            Map<String, Object> kpis = (Map<String, Object>) data.get("kpis");
            int r = 0;
            Row titleRow = kpiSheet.createRow(r++);
            titleRow.createCell(0).setCellValue("Key Performance Indicators");
            titleRow.getCell(0).setCellStyle(headerStyle);
            
            for (Map.Entry<String, Object> entry : kpis.entrySet()) {
                Row row = kpiSheet.createRow(r++);
                Cell c0 = row.createCell(0);
                c0.setCellValue(entry.getKey());
                c0.setCellStyle(dataStyle);
                
                Cell c1 = row.createCell(1);
                c1.setCellValue(String.valueOf(entry.getValue()));
                c1.setCellStyle(dataStyle);
            }
            kpiSheet.autoSizeColumn(0);
            kpiSheet.autoSizeColumn(1);

            // ================== Trends ==================
            Sheet trendSheet = workbook.createSheet("Trends");
            List<Map<String, Object>> trends = (List<Map<String, Object>>) data.get("bomCreationTrends");
            r = 0;
            if (trends != null && !trends.isEmpty()) {
                Row header = trendSheet.createRow(r++);
                String[] tHeaders = {"Month", "Created", "Approved"};
                for(int i=0; i<tHeaders.length; i++) {
                    Cell c = header.createCell(i);
                    c.setCellValue(tHeaders[i]);
                    c.setCellStyle(headerStyle);
                }

                for (Map<String, Object> t : trends) {
                    Row row = trendSheet.createRow(r++);
                    row.createCell(0).setCellValue((String) t.get("month"));
                    row.createCell(1).setCellValue(((Number) t.get("created")).doubleValue());
                    row.createCell(2).setCellValue(((Number) t.get("approved")).doubleValue());
                    for(int i=0; i<3; i++) row.getCell(i).setCellStyle(dataStyle);
                }
                for(int i=0; i<3; i++) trendSheet.autoSizeColumn(i);

                try {
                    XSSFDrawing drawing = ((XSSFSheet) trendSheet).createDrawingPatriarch();
                    XSSFClientAnchor anchor = drawing.createAnchor(0, 0, 0, 0, 4, 1, 14, 15);
                    XSSFChart chart = drawing.createChart(anchor);
                    chart.setTitleText("Creation Trends");
                    chart.setTitleOverlay(false);

                    XDDFCategoryAxis bottomAxis = chart.createCategoryAxis(AxisPosition.BOTTOM);
                    XDDFValueAxis leftAxis = chart.createValueAxis(AxisPosition.LEFT);
                    leftAxis.setCrosses(AxisCrosses.AUTO_ZERO);

                    XDDFDataSource<String> months = XDDFDataSourcesFactory.fromStringCellRange((XSSFSheet) trendSheet, new CellRangeAddress(1, trends.size(), 0, 0));
                    XDDFNumericalDataSource<Double> created = XDDFDataSourcesFactory.fromNumericCellRange((XSSFSheet) trendSheet, new CellRangeAddress(1, trends.size(), 1, 1));
                    XDDFNumericalDataSource<Double> approved = XDDFDataSourcesFactory.fromNumericCellRange((XSSFSheet) trendSheet, new CellRangeAddress(1, trends.size(), 2, 2));

                    XDDFLineChartData dataChart = (XDDFLineChartData) chart.createData(ChartTypes.LINE, bottomAxis, leftAxis);
                    XDDFLineChartData.Series series1 = (XDDFLineChartData.Series) dataChart.addSeries(months, created);
                    series1.setTitle("Created", null);
                    XDDFLineChartData.Series series2 = (XDDFLineChartData.Series) dataChart.addSeries(months, approved);
                    series2.setTitle("Approved", null);
                    chart.plot(dataChart);
                } catch (Exception ex) {}
            }

            // ================== CR Throughput ==================
            Sheet crSheet = workbook.createSheet("CR Throughput");
            List<Map<String, Object>> crs = (List<Map<String, Object>>) data.get("crThroughput");
            r = 0;
            if (crs != null && !crs.isEmpty()) {
                Row header = crSheet.createRow(r++);
                String[] cHeaders = {"Period", "Submitted", "Approved", "Rejected"};
                for(int i=0; i<cHeaders.length; i++) {
                    Cell c = header.createCell(i);
                    c.setCellValue(cHeaders[i]);
                    c.setCellStyle(headerStyle);
                }
                for (Map<String, Object> t : crs) {
                    Row row = crSheet.createRow(r++);
                    row.createCell(0).setCellValue((String) t.get("period"));
                    row.createCell(1).setCellValue(((Number) t.get("submitted")).doubleValue());
                    row.createCell(2).setCellValue(((Number) t.get("approved")).doubleValue());
                    row.createCell(3).setCellValue(((Number) t.get("rejected")).doubleValue());
                    for(int i=0; i<4; i++) row.getCell(i).setCellStyle(dataStyle);
                }
                for(int i=0; i<4; i++) crSheet.autoSizeColumn(i);
                
                try {
                    XSSFDrawing drawing = ((XSSFSheet) crSheet).createDrawingPatriarch();
                    XSSFClientAnchor anchor = drawing.createAnchor(0, 0, 0, 0, 5, 1, 15, 15);
                    XSSFChart chart = drawing.createChart(anchor);
                    chart.setTitleText("Change Request Throughput");
                    chart.setTitleOverlay(false);
                    XDDFCategoryAxis bottomAxis = chart.createCategoryAxis(AxisPosition.BOTTOM);
                    XDDFValueAxis leftAxis = chart.createValueAxis(AxisPosition.LEFT);
                    leftAxis.setCrosses(AxisCrosses.AUTO_ZERO);
                    XDDFDataSource<String> periods = XDDFDataSourcesFactory.fromStringCellRange((XSSFSheet) crSheet, new CellRangeAddress(1, crs.size(), 0, 0));
                    XDDFNumericalDataSource<Double> submitted = XDDFDataSourcesFactory.fromNumericCellRange((XSSFSheet) crSheet, new CellRangeAddress(1, crs.size(), 1, 1));
                    XDDFBarChartData dataChart = (XDDFBarChartData) chart.createData(ChartTypes.BAR, bottomAxis, leftAxis);
                    XDDFBarChartData.Series series1 = (XDDFBarChartData.Series) dataChart.addSeries(periods, submitted);
                    series1.setTitle("Submitted", null);
                    chart.plot(dataChart);
                } catch (Exception ex) {}
            }
            
            // ================== Top Modified Records ==================
            Sheet topSheet = workbook.createSheet("Top Modified");
            List<Map<String, Object>> top = (List<Map<String, Object>>) data.get("topModifiedRecords");
            r = 0;
            if (top != null && !top.isEmpty()) {
                Row header = topSheet.createRow(r++);
                String[] tHeaders = {"ID", "Description", "Domain", "Change Count"};
                for(int i=0; i<tHeaders.length; i++) {
                    Cell c = header.createCell(i);
                    c.setCellValue(tHeaders[i]);
                    c.setCellStyle(headerStyle);
                }
                for (Map<String, Object> t : top) {
                    Row row = topSheet.createRow(r++);
                    row.createCell(0).setCellValue((String) t.get("id"));
                    row.createCell(1).setCellValue((String) t.get("description"));
                    row.createCell(2).setCellValue((String) t.get("domain"));
                    row.createCell(3).setCellValue(((Number) t.get("changeCount")).doubleValue());
                    for(int i=0; i<4; i++) row.getCell(i).setCellStyle(dataStyle);
                }
                for(int i=0; i<4; i++) topSheet.autoSizeColumn(i);
            }
            
            workbook.write(out);
            return out.toByteArray();
        }
    }

    public static byte[] generatePdf(Map<String, Object> data) throws Exception {
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page = new PDPage();
            doc.addPage(page);
            try (PDPageContentStream stream = new PDPageContentStream(doc, page)) {
                
                // Title
                stream.beginText();
                stream.setFont(new PDType1Font(FontName.HELVETICA_BOLD), 20);
                stream.setNonStrokingColor(Color.DARK_GRAY);
                stream.newLineAtOffset(50, 720);
                stream.showText("Analytics Report");
                stream.endText();
                
                // Draw line separator
                stream.setStrokingColor(Color.LIGHT_GRAY);
                stream.setLineWidth(1f);
                stream.moveTo(50, 705);
                stream.lineTo(550, 705);
                stream.stroke();
                
                // KPIs Table
                Map<String, Object> kpis = (Map<String, Object>) data.get("kpis");
                int startY = 670;
                
                stream.beginText();
                stream.setFont(new PDType1Font(FontName.HELVETICA_BOLD), 14);
                stream.setNonStrokingColor(Color.BLACK);
                stream.newLineAtOffset(50, startY);
                stream.showText("Executive Summary");
                stream.endText();
                
                startY -= 20;
                stream.beginText();
                stream.setFont(new PDType1Font(FontName.HELVETICA), 10);
                stream.newLineAtOffset(50, startY);
                for (Map.Entry<String, Object> entry : kpis.entrySet()) {
                    stream.showText(entry.getKey() + ": " + entry.getValue());
                    startY -= 15;
                    stream.newLineAtOffset(0, -15);
                }
                stream.endText();
                
                // CR Throughput Bar Chart
                startY -= 30;
                stream.beginText();
                stream.setFont(new PDType1Font(FontName.HELVETICA_BOLD), 14);
                stream.newLineAtOffset(50, startY);
                stream.showText("Change Request Throughput (Submitted)");
                stream.endText();
                
                startY -= 20;
                List<Map<String, Object>> crs = (List<Map<String, Object>>) data.get("crThroughput");
                if (crs != null && !crs.isEmpty()) {
                    int chartX = 50;
                    int chartY = startY - 100; // Baseline
                    int barWidth = 30;
                    int gap = 20;
                    
                    // find max
                    double max = 1;
                    for (Map<String, Object> c : crs) {
                        double v = ((Number) c.get("submitted")).doubleValue();
                        if (v > max) max = v;
                    }
                    
                    int currentX = chartX;
                    for (Map<String, Object> c : crs) {
                        double val = ((Number) c.get("submitted")).doubleValue();
                        int barHeight = (int) ((val / max) * 80);
                        
                        // draw bar
                        stream.setNonStrokingColor(new Color(100, 149, 237)); // Cornflower blue
                        stream.addRect(currentX, chartY, barWidth, barHeight);
                        stream.fill();
                        
                        // draw text label
                        stream.setNonStrokingColor(Color.DARK_GRAY);
                        stream.beginText();
                        stream.setFont(new PDType1Font(FontName.HELVETICA), 8);
                        stream.newLineAtOffset(currentX, chartY - 15);
                        stream.showText((String) c.get("period"));
                        stream.endText();
                        
                        // draw val
                        stream.beginText();
                        stream.newLineAtOffset(currentX + 5, chartY + barHeight + 5);
                        stream.showText(String.valueOf((int)val));
                        stream.endText();
                        
                        currentX += barWidth + gap;
                    }
                }

                // Add a new page for Top Modified
                PDPage page2 = new PDPage();
                doc.addPage(page2);
                try (PDPageContentStream stream2 = new PDPageContentStream(doc, page2)) {
                    int p2Y = 720;
                    stream2.beginText();
                    stream2.setFont(new PDType1Font(FontName.HELVETICA_BOLD), 14);
                    stream2.setNonStrokingColor(Color.BLACK);
                    stream2.newLineAtOffset(50, p2Y);
                    stream2.showText("Top Modified Records");
                    stream2.endText();
                    
                    p2Y -= 30;
                    
                    List<Map<String, Object>> top = (List<Map<String, Object>>) data.get("topModifiedRecords");
                    if (top != null && !top.isEmpty()) {
                        // draw table headers
                        stream2.setStrokingColor(Color.GRAY);
                        stream2.setLineWidth(1f);
                        stream2.moveTo(50, p2Y);
                        stream2.lineTo(550, p2Y);
                        stream2.stroke();
                        
                        p2Y -= 15;
                        stream2.beginText();
                        stream2.setFont(new PDType1Font(FontName.HELVETICA_BOLD), 10);
                        stream2.newLineAtOffset(50, p2Y);
                        stream2.showText("ID");
                        stream2.newLineAtOffset(100, 0);
                        stream2.showText("Description");
                        stream2.newLineAtOffset(250, 0);
                        stream2.showText("Domain");
                        stream2.newLineAtOffset(80, 0);
                        stream2.showText("Changes");
                        stream2.endText();
                        
                        p2Y -= 5;
                        stream2.moveTo(50, p2Y);
                        stream2.lineTo(550, p2Y);
                        stream2.stroke();
                        
                        for (Map<String, Object> t : top) {
                            p2Y -= 15;
                            stream2.beginText();
                            stream2.setFont(new PDType1Font(FontName.HELVETICA), 9);
                            stream2.newLineAtOffset(50, p2Y);
                            stream2.showText(t.get("id") == null ? "" : t.get("id").toString());
                            stream2.newLineAtOffset(100, 0);
                            String desc = t.get("description") == null ? "" : t.get("description").toString();
                            if (desc.length() > 40) desc = desc.substring(0, 40) + "...";
                            stream2.showText(desc);
                            stream2.newLineAtOffset(250, 0);
                            stream2.showText(t.get("domain") == null ? "" : t.get("domain").toString());
                            stream2.newLineAtOffset(80, 0);
                            stream2.showText(t.get("changeCount") == null ? "0" : t.get("changeCount").toString());
                            stream2.endText();
                            
                            p2Y -= 5;
                            stream2.moveTo(50, p2Y);
                            stream2.lineTo(550, p2Y);
                            stream2.stroke();
                        }
                    }
                }
            }
            doc.save(out);
            return out.toByteArray();
        }
    }
}
