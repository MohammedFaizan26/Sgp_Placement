package com.polytechnic.placement.services;

import com.itextpdf.io.image.ImageData;
import com.itextpdf.io.image.ImageDataFactory;
import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.colors.DeviceRgb;
import com.itextpdf.kernel.geom.PageSize;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.borders.Border;
import com.itextpdf.layout.borders.SolidBorder;
import com.itextpdf.layout.element.*;
import com.itextpdf.layout.properties.HorizontalAlignment;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import com.itextpdf.layout.properties.VerticalAlignment;
import com.polytechnic.placement.models.Student;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.util.Base64;
import java.util.logging.Logger;

@Service
public class ResumeService {

    // Dark Navy Blue from the image template
    private static final DeviceRgb THEME_COLOR = new DeviceRgb(25, 55, 109); 
    // Light gray for borders/separators
    private static final DeviceRgb LINE_COLOR = new DeviceRgb(200, 200, 200); 

    private static final Logger LOGGER = Logger.getLogger(ResumeService.class.getName());

    public byte[] generateResume(Student student) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter writer = new PdfWriter(out);
            PdfDocument pdf = new PdfDocument(writer);
            Document document = new Document(pdf, PageSize.A4);
            document.setMargins(30, 30, 30, 30);

            // ==========================================
            // 1. HEADER SECTION (Photo + Name)
            // ==========================================
            Table headerTable = new Table(UnitValue.createPercentArray(new float[]{1.2f, 3.8f})).useAllAvailableWidth();
            headerTable.setBorder(Border.NO_BORDER);

            // --- Left: Photo ---
            Cell imageCell = new Cell().setBorder(Border.NO_BORDER).setVerticalAlignment(VerticalAlignment.MIDDLE);
            if (student.getProfileImage() != null && !student.getProfileImage().isEmpty()) {
                try {
                    String base64Image = student.getProfileImage();
                    if (base64Image.contains(",")) {
                        base64Image = base64Image.split(",")[1];
                    }
                    if (base64Image.length() > 100) {
                        byte[] imageBytes = Base64.getDecoder().decode(base64Image);
                        ImageData imageData = ImageDataFactory.create(imageBytes);
                        Image img = new Image(imageData);
                        img.scaleToFit(100, 110);
                        img.setBorder(new SolidBorder(ColorConstants.WHITE, 2));
                        imageCell.add(img);
                    } else {
                        imageCell.add(createPlaceholderImage());
                    }
                } catch (Exception e) {
                    imageCell.add(createPlaceholderImage());
                }
            } else {
                imageCell.add(createPlaceholderImage());
            }
            headerTable.addCell(imageCell);

            // --- Right: Name & Branch ---
            Cell infoCell = new Cell().setBorder(Border.NO_BORDER).setVerticalAlignment(VerticalAlignment.MIDDLE).setPaddingLeft(20);
            
            // Name
            Paragraph name = new Paragraph(student.getFullName() != null ? student.getFullName().toUpperCase() : "STUDENT NAME")
                    .setBold()
                    .setFontSize(28)
                    .setFontColor(THEME_COLOR)
                    .setTextAlignment(TextAlignment.LEFT)
                    .setMarginBottom(0);
            infoCell.add(name);

            // Separator Line
            infoCell.add(new Div().setBorderBottom(new SolidBorder(THEME_COLOR, 1.5f)).setMarginTop(4).setMarginBottom(6));

            // Branch Header
            String branchText = student.getBranch() != null ? student.getBranch().toUpperCase() : "BRANCH";
            if (!branchText.contains("ENGINEERING")) branchText += " ENGINEERING";
            
            Paragraph branchPara = new Paragraph()
                    .add(new Text(branchText).setBold().setFontSize(11).setFontColor(ColorConstants.GRAY))
                    .setTextAlignment(TextAlignment.LEFT);
            infoCell.add(branchPara);

            headerTable.addCell(infoCell);
            document.add(headerTable);
            
            document.add(new Paragraph("\n").setFontSize(15));

            // ==========================================
            // 2. OBJECTIVE SECTION
            // ==========================================
            document.add(new Paragraph("OBJECTIVE")
                    .setBold()
                    .setFontSize(10)
                    .setFontColor(THEME_COLOR)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setMarginBottom(2));
            
            String objectiveText = "Aspiring " + (student.getBranch() != null ? student.getBranch() : "Engineering") 
                    + " diploma holder seeking an internship or entry-level position to apply my technical skills in a practical environment "
                    + "while continuing to learn and contribute effectively to the team.";
            
            document.add(new Paragraph(objectiveText)
                    .setFontSize(9)
                    .setTextAlignment(TextAlignment.LEFT)
                    .setMarginBottom(10));
            document.add(new Paragraph("\n").setFontSize(10));

            // ==========================================
            // 3. ACADEMIC INFO SECTION (Two Columns)
            // ==========================================
            Table bodyTable = new Table(UnitValue.createPercentArray(new float[]{1, 1})).useAllAvailableWidth();
            bodyTable.setBorder(Border.NO_BORDER);
            
            // --- LEFT COLUMN ---
            Cell leftCol = new Cell().setBorder(Border.NO_BORDER).setPaddingRight(10).setVerticalAlignment(VerticalAlignment.TOP);
            leftCol.add(createSectionHeader("PERSONAL & ACADEMIC DETAILS"));
            Table personalTable = new Table(UnitValue.createPercentArray(new float[]{1, 1.5f})).useAllAvailableWidth();
            
            addDetailRow(personalTable, "Register No:", student.getEnrollmentNumber(), true);
            addDetailRow(personalTable, "Gender:", student.getGender(), true);
            addDetailRow(personalTable, "Date of Birth:", student.getDob(), true);
            
            String ageVal = "-";
            if (student.getDob() != null && !student.getDob().isEmpty()) {
                try {
                    java.time.LocalDate birthDate = java.time.LocalDate.parse(student.getDob());
                    java.time.LocalDate today = java.time.LocalDate.now();
                    int age = java.time.Period.between(birthDate, today).getYears();
                    ageVal = age > 0 ? age + " Years" : "0 Years";
                } catch (Exception e) {
                    LOGGER.warning("Could not parse Date of Birth for age calculation: " + student.getDob());
                }
            }
            addDetailRow(personalTable, "Age:", ageVal, true);

            addDetailRow(personalTable, "Branch:", student.getBranch(), true);
            
            // SSLC
            String sslcVal = (student.getSslcPercentage() != null && !student.getSslcPercentage().equals("0") ? student.getSslcPercentage() : "N/A") 
                    + (student.getSslcPercentage() != null && !student.getSslcPercentage().equals("0") ? "%" : "")
                    + " (" + (student.getSslcYear() != null ? student.getSslcYear() : "N/A") + ")";
            addDetailRow(personalTable, "SSLC Percentage:", sslcVal, true);
            
            // ITI Details
            String itiVal = "-";
            if (student.getItiPercentage() != null && !student.getItiPercentage().isEmpty() && !student.getItiPercentage().equals("0")) {
                itiVal = student.getItiPercentage() + "% (" + (student.getItiYear() != null ? student.getItiYear() : "N/A") + ")";
            }
            addDetailRow(personalTable, "ITI Details:", itiVal, true);
            
            addDetailRow(personalTable, "Preference after Diploma:", student.getPreference(), true);
            
            leftCol.add(personalTable);
            bodyTable.addCell(leftCol);

            // --- RIGHT COLUMN ---
            Cell rightCol = new Cell().setBorder(Border.NO_BORDER).setPaddingLeft(10).setVerticalAlignment(VerticalAlignment.TOP);
            rightCol.add(createSectionHeader("DIPLOMA ACADEMIC PERFORMANCE"));
            Table gradeTable = new Table(UnitValue.createPercentArray(new float[]{3, 1})).useAllAvailableWidth();
            
            addPerformanceRow(gradeTable, "Diploma 1st Sem:", student.getDiplomaSem1());
            addPerformanceRow(gradeTable, "Diploma 2nd Sem:", student.getDiplomaSem2());
            addPerformanceRow(gradeTable, "Diploma 3rd Sem:", student.getDiplomaSem3());
            addPerformanceRow(gradeTable, "Diploma 4th Sem:", student.getDiplomaSem4());
            
            gradeTable.addCell(new Cell().add(new Paragraph("Aggregate (1st to 4th Sem):").setBold().setFontSize(9))
                    .setBorder(Border.NO_BORDER).setBorderBottom(new SolidBorder(LINE_COLOR, 0.5f)).setPadding(4));
            gradeTable.addCell(new Cell().add(new Paragraph(student.getDiplomaAggregate() + "%").setBold().setTextAlignment(TextAlignment.RIGHT).setFontSize(9))
                    .setBorder(Border.NO_BORDER).setBorderBottom(new SolidBorder(LINE_COLOR, 0.5f)).setPadding(4));
            
            addPerformanceRow(gradeTable, "Current Backlogs:", student.getCurrentBacklogs());
            addPerformanceRow(gradeTable, "History of Backlogs:", student.getHistoryBacklogs());
            
            rightCol.add(gradeTable);
            bodyTable.addCell(rightCol);

            document.add(bodyTable);
            document.add(new Paragraph("\n").setFontSize(15));

            // ==========================================
            // 4. SKILLS & PROJECTS SECTION
            // ==========================================
            document.add(createSectionHeader("SKILLS, PROJECTS & ACHIEVEMENTS"));
            
            Table skillTable = new Table(1).useAllAvailableWidth();
            skillTable.setBorder(Border.NO_BORDER);

            // Skills
            skillTable.addCell(new Cell().add(
                new Paragraph().add(new Text("Technical Skills: ").setBold().setFontColor(THEME_COLOR).setFontSize(9))
                              .add(new Text(student.getSkills() != null ? student.getSkills() : "N/A").setFontSize(9))
            ).setBorder(Border.NO_BORDER).setPadding(2).setPaddingLeft(5));

            // Projects
            if (student.getProjects() != null && !student.getProjects().isEmpty()) {
                skillTable.addCell(new Cell().add(new Paragraph("Projects:").setBold().setFontColor(THEME_COLOR).setFontSize(9))
                        .setBorder(Border.NO_BORDER).setPadding(2).setPaddingLeft(5).setPaddingTop(4));
                for(String p : student.getProjects().split("\n")) {
                    if(!p.trim().isEmpty()) {
                        skillTable.addCell(new Cell().add(new Paragraph("• " + p.trim()).setFontSize(9).setMarginLeft(10))
                                .setBorder(Border.NO_BORDER).setPadding(1));
                    }
                }
            }

            // Achievements
            if (student.getAchievements() != null && !student.getAchievements().isEmpty()) {
                skillTable.addCell(new Cell().add(new Paragraph("Achievements:").setBold().setFontColor(THEME_COLOR).setFontSize(9))
                        .setBorder(Border.NO_BORDER).setPadding(2).setPaddingLeft(5).setPaddingTop(4));
                for(String a : student.getAchievements().split("\n")) {
                    if(!a.trim().isEmpty()) {
                        skillTable.addCell(new Cell().add(new Paragraph("• " + a.trim()).setFontSize(9).setMarginLeft(10))
                                .setBorder(Border.NO_BORDER).setPadding(1));
                    }
                }
            }
            document.add(skillTable);
            document.add(new Paragraph("\n").setFontSize(15));

            // ==========================================
            // 5. CONTACT DETAILS SECTION
            // ==========================================
            document.add(createSectionHeader("CONTACT DETAILS"));
            Table contactTable = new Table(UnitValue.createPercentArray(new float[]{1, 2.5f})).useAllAvailableWidth();
            
            addDetailRow(contactTable, "Mobile:", student.getPhone(), true);
            addDetailRow(contactTable, "Alt Contact:", student.getAltPhone(), true);
            addDetailRow(contactTable, "Email:", student.getEmail(), true);
            addDetailRow(contactTable, "Address:", student.getAddress(), false);
            
            document.add(contactTable);
            document.add(new Paragraph("\n").setFontSize(20));

            // ==========================================
            // 6. DECLARATION SECTION
            // ==========================================
            document.add(new Paragraph("DECLARATION")
                    .setBold()
                    .setFontSize(10)
                    .setFontColor(THEME_COLOR)
                    .setMarginBottom(4));

            document.add(new Paragraph("I hereby declare that the above information is true and correct to the best of my knowledge and belief.")
                    .setFontSize(9)
                    .setMarginBottom(20));

            // Signature & Place
            Table footerTable = new Table(UnitValue.createPercentArray(new float[]{1, 1})).useAllAvailableWidth();
            footerTable.setBorder(Border.NO_BORDER);

            footerTable.addCell(new Cell().add(new Paragraph("Place: ____________________").setFontSize(10))
                    .setBorder(Border.NO_BORDER).setVerticalAlignment(VerticalAlignment.BOTTOM));

            String studentName = student.getFullName() != null ? student.getFullName().toUpperCase() : "STUDENT";
            footerTable.addCell(new Cell().add(new Paragraph("Signature: " + studentName)
                            .setFontSize(10).setBold().setTextAlignment(TextAlignment.RIGHT))
                    .setBorder(Border.NO_BORDER).setVerticalAlignment(VerticalAlignment.BOTTOM));

            document.add(footerTable);

            document.close();
        } catch (Exception e) {
            LOGGER.severe("Error generating PDF Resume: " + e.getMessage());
            throw new RuntimeException("Error generating PDF", e);
        }

        return out.toByteArray();
    }

    private Cell createSectionHeader(String title) {
        return new Cell()
                .add(new Paragraph(title).setBold().setFontColor(ColorConstants.WHITE).setFontSize(9))
                .setBackgroundColor(THEME_COLOR)
                .setBorder(Border.NO_BORDER)
                .setPadding(4)
                .setMarginBottom(8)
                .setTextAlignment(TextAlignment.LEFT);
    }
    
    private void addDetailRow(Table table, String label, String value, boolean addSeparator) {
        table.addCell(new Cell().add(new Paragraph(label).setFontSize(9).setBold().setFontColor(ColorConstants.DARK_GRAY))
                .setBorder(Border.NO_BORDER).setPadding(3).setPaddingLeft(5));
        
        Cell valueCell = new Cell().add(new Paragraph(value != null ? value : "-").setFontSize(9))
                .setBorder(Border.NO_BORDER).setPadding(3);

        if(addSeparator) {
             valueCell.setBorderBottom(new SolidBorder(new DeviceRgb(240, 240, 240), 1));
        }
        table.addCell(valueCell);
    }
    
    private void addPerformanceRow(Table table, String label, String value) {
        table.addCell(new Cell().add(new Paragraph(label).setFontSize(9).setFontColor(ColorConstants.BLACK))
                .setBorder(Border.NO_BORDER).setBorderBottom(new SolidBorder(LINE_COLOR, 0.5f)).setPadding(4).setPaddingLeft(5));
        
        String valText = (value != null && !value.isEmpty()) ? value : "-";
        if(label.contains("Sem") && !valText.equals("-") && !valText.contains("%")) valText += "%";
        
        table.addCell(new Cell().add(new Paragraph(valText).setBold().setTextAlignment(TextAlignment.RIGHT).setFontSize(9))
                .setBorder(Border.NO_BORDER).setBorderBottom(new SolidBorder(LINE_COLOR, 0.5f)).setPadding(4).setPaddingRight(5));
    }

    private Paragraph createPlaceholderImage() {
         return new Paragraph("PHOTO")
                 .setFontColor(ColorConstants.LIGHT_GRAY)
                 .setBorder(new SolidBorder(ColorConstants.GRAY, 0.5f))
                 .setHeight(110).setWidth(100)
                 .setVerticalAlignment(VerticalAlignment.MIDDLE)
                 .setHorizontalAlignment(HorizontalAlignment.CENTER)
                 .setTextAlignment(TextAlignment.CENTER)
                 .setFontSize(8);
    }
}
