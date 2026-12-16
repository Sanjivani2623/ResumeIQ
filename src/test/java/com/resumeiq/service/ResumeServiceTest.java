package com.resumeiq.service;

import com.resumeiq.dto.AnalysisResponse;
import com.resumeiq.entity.ResumeAnalysis;
import com.resumeiq.exception.AnalysisNotFoundException;
import com.resumeiq.exception.InvalidInputException;
import com.resumeiq.repository.ResumeRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ResumeServiceTest {

    @Mock
    private PdfService pdfService;
    @Mock
    private ResumeRepository repository;

    private ResumeService service;
    private final MockMultipartFile file =
            new MockMultipartFile("resume", "cv.pdf", "application/pdf", new byte[]{1});

    @BeforeEach
    void setUp() {
        service = new ResumeService(pdfService, new MlService(75, 50), repository);
    }

    @Test
    void analyzesAndPersists() {
        when(pdfService.extractText(file)).thenReturn("Java and MySQL developer");
        when(repository.save(any(ResumeAnalysis.class))).thenAnswer(call -> call.getArgument(0));

        AnalysisResponse response = service.analyze(file, "Java, MySQL and Docker");

        ArgumentCaptor<ResumeAnalysis> saved = ArgumentCaptor.forClass(ResumeAnalysis.class);
        verify(repository).save(saved.capture());
        assertEquals("cv.pdf", saved.getValue().getFilename());
        assertEquals(List.of("docker"), response.missingSkills());
    }

    @Test
    void rejectsBlankOrOversizedJobDescription() {
        assertThrows(InvalidInputException.class, () -> service.analyze(file, "  "));
        assertThrows(InvalidInputException.class, () -> service.analyze(file, "a".repeat(20_001)));
        verifyNoInteractions(pdfService, repository);
    }

    @Test
    void doesNotSaveWhenPdfExtractionFails() {
        when(pdfService.extractText(file)).thenThrow(new InvalidInputException("bad pdf"));
        assertThrows(InvalidInputException.class, () -> service.analyze(file, "Java"));
        verifyNoInteractions(repository);
    }

    @Test
    void throwsWhenAnalysisIsMissing() {
        when(repository.findById(9L)).thenReturn(Optional.empty());
        assertThrows(AnalysisNotFoundException.class, () -> service.getById(9L));
    }

    @Test
    void loadsAnalysesSavedBeforeTheChecklist() {
        ResumeAnalysis old = new ResumeAnalysis();
        old.setMatchScore(58.56);
        old.setCosineSimilarity(0.4655);
        old.setSkillCoverage(64.29);
        when(repository.findById(1L)).thenReturn(Optional.of(old));

        AnalysisResponse response = service.getById(1L);

        assertEquals(58.56, response.matchScore());
        assertNull(response.breakdown());
    }

    @Test
    void deletesExistingAnalysis() {
        ResumeAnalysis analysis = new ResumeAnalysis();
        when(repository.findById(1L)).thenReturn(Optional.of(analysis));
        service.delete(1L);
        verify(repository).delete(analysis);
    }
}
