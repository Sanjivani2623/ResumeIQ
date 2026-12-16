package com.resumeiq.controller;

import com.resumeiq.dto.AnalysisResponse;
import com.resumeiq.exception.AnalysisNotFoundException;
import com.resumeiq.exception.InvalidInputException;
import com.resumeiq.service.ResumeService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ResumeController.class)
class ResumeControllerTest {

    @Autowired
    private MockMvc mvc;
    @MockitoBean
    private ResumeService service;

    private final MockMultipartFile file =
            new MockMultipartFile("resume", "cv.pdf", "application/pdf", new byte[]{1});
    private final AnalysisResponse response = new AnalysisResponse(1L, "cv.pdf", 80, 0.71, 100, true,
            List.of("java"), List.of(), "Strong Match", LocalDateTime.now(), 3.0, 2, "text", null);

    @Test
    void uploadsResume() throws Exception {
        when(service.analyze(any(), eq("Java"))).thenReturn(response);
        mvc.perform(multipart("/api/resumes/analyze").file(file).param("jobDescription", "Java"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.matchScore").value(80.0));
    }

    @Test
    void rejectsInvalidFile() throws Exception {
        when(service.analyze(any(), any())).thenThrow(new InvalidInputException("Only PDF files are supported"));
        mvc.perform(multipart("/api/resumes/analyze").file(file).param("jobDescription", "Java"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Only PDF files are supported"));
    }

    @Test
    void rejectsMissingJobDescription() throws Exception {
        mvc.perform(multipart("/api/resumes/analyze").file(file))
                .andExpect(status().isBadRequest());
    }

    @Test
    void getsOneAndAll() throws Exception {
        when(service.getById(1L)).thenReturn(response);
        when(service.getAll()).thenReturn(List.of(response));
        mvc.perform(get("/api/resumes/1")).andExpect(jsonPath("$.id").value(1));
        mvc.perform(get("/api/resumes")).andExpect(jsonPath("$[0].id").value(1));
    }

    @Test
    void deletesAndReportsMissingRecords() throws Exception {
        mvc.perform(delete("/api/resumes/1")).andExpect(status().isNoContent());
        verify(service).delete(1L);
        doThrow(new AnalysisNotFoundException(2L)).when(service).delete(2L);
        mvc.perform(delete("/api/resumes/2")).andExpect(status().isNotFound());
    }
}
