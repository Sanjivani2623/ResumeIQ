package com.resumeiq.service;

import com.resumeiq.exception.InvalidInputException;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.encryption.InvalidPasswordException;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Locale;

/** Extracts readable text from uploaded PDF resumes using Apache PDFBox 3.x. */
@Service
public class PdfService {

    private static final byte[] PDF_MAGIC = {'%', 'P', 'D', 'F'};

    public String extractText(MultipartFile file) {
        validate(file);
        byte[] bytes = readBytes(file);
        if (!hasPdfSignature(bytes)) {
            throw new InvalidInputException("The uploaded file is not a valid PDF document");
        }
        return extractText(bytes);
    }

    String extractText(byte[] pdfBytes) {
        try (PDDocument document = Loader.loadPDF(pdfBytes)) {
            if (document.isEncrypted()) {
                throw new InvalidInputException("Encrypted PDFs are not supported");
            }
            String text = new PDFTextStripper().getText(document);
            if (text == null || text.isBlank()) {
                throw new InvalidInputException(
                        "No readable text found in the PDF. Scanned (image-only) PDFs are not supported");
            }
            return text.trim();
        } catch (InvalidPasswordException e) {
            throw new InvalidInputException("Encrypted or password-protected PDFs are not supported");
        } catch (IOException e) {
            throw new InvalidInputException("The uploaded PDF is corrupted or could not be read");
        }
    }

    private void validate(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new InvalidInputException("Resume file must not be empty");
        }
        String name = file.getOriginalFilename();
        boolean pdfName = name != null && name.toLowerCase(Locale.ROOT).endsWith(".pdf");
        if (!pdfName) {
            throw new InvalidInputException("Only PDF files are supported");
        }
        String type = file.getContentType();
        if (type != null && !type.equalsIgnoreCase("application/pdf")
                && !type.equalsIgnoreCase("application/octet-stream")) {
            throw new InvalidInputException("Only PDF files are supported");
        }
    }

    private byte[] readBytes(MultipartFile file) {
        try {
            return file.getBytes();
        } catch (IOException e) {
            throw new InvalidInputException("The uploaded file could not be read");
        }
    }

    private boolean hasPdfSignature(byte[] bytes) {
        if (bytes.length < PDF_MAGIC.length) {
            return false;
        }
        for (int i = 0; i < PDF_MAGIC.length; i++) {
            if (bytes[i] != PDF_MAGIC[i]) {
                return false;
            }
        }
        return true;
    }
}
