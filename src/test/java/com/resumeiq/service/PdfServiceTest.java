package com.resumeiq.service;

import com.resumeiq.exception.InvalidInputException;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.encryption.AccessPermission;
import org.apache.pdfbox.pdmodel.encryption.StandardProtectionPolicy;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.IOException;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class PdfServiceTest {

    private final PdfService pdfService = new PdfService();

    @Test
    void extractsTextFromValidPdf() throws IOException {
        MockMultipartFile file = pdf("resume.pdf", textPdf("Java developer with Spring Boot and MySQL"));
        String text = pdfService.extractText(file);
        assertTrue(text.contains("Spring Boot"));
    }

    @Test
    void rejectsEmptyFile() {
        MockMultipartFile file = new MockMultipartFile("resume", "resume.pdf", "application/pdf", new byte[0]);
        assertThrows(InvalidInputException.class, () -> pdfService.extractText(file));
    }

    @Test
    void rejectsNonPdfExtension() {
        MockMultipartFile file = new MockMultipartFile("resume", "resume.txt", "text/plain", "hello".getBytes());
        assertThrows(InvalidInputException.class, () -> pdfService.extractText(file));
    }

    @Test
    void rejectsFakePdfContent() {
        MockMultipartFile file = new MockMultipartFile("resume", "resume.pdf", "application/pdf", "not a pdf".getBytes());
        assertThrows(InvalidInputException.class, () -> pdfService.extractText(file));
    }

    @Test
    void rejectsCorruptedPdf() {
        MockMultipartFile file = new MockMultipartFile("resume", "resume.pdf", "application/pdf",
                "%PDF-1.7 garbage that is not a real document".getBytes());
        assertThrows(InvalidInputException.class, () -> pdfService.extractText(file));
    }

    @Test
    void rejectsPdfWithoutText() throws IOException {
        MockMultipartFile file = pdf("blank.pdf", textPdf(null));
        assertThrows(InvalidInputException.class, () -> pdfService.extractText(file));
    }

    @Test
    void rejectsEncryptedPdf() throws IOException {
        MockMultipartFile file = pdf("locked.pdf", encryptedPdf("Secret resume text"));
        assertThrows(InvalidInputException.class, () -> pdfService.extractText(file));
    }

    private MockMultipartFile pdf(String name, byte[] content) {
        return new MockMultipartFile("resume", name, "application/pdf", content);
    }

    private byte[] textPdf(String text) throws IOException {
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            fillPage(doc, text);
            doc.save(out);
            return out.toByteArray();
        }
    }

    private byte[] encryptedPdf(String text) throws IOException {
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            fillPage(doc, text);
            StandardProtectionPolicy policy =
                    new StandardProtectionPolicy("owner-pass", "user-pass", new AccessPermission());
            policy.setEncryptionKeyLength(128);
            doc.protect(policy);
            doc.save(out);
            return out.toByteArray();
        }
    }

    private void fillPage(PDDocument doc, String text) throws IOException {
        PDPage page = new PDPage();
        doc.addPage(page);
        if (text == null) {
            return;
        }
        try (PDPageContentStream content = new PDPageContentStream(doc, page)) {
            content.beginText();
            content.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 12);
            content.newLineAtOffset(50, 700);
            content.showText(text);
            content.endText();
        }
    }
}
