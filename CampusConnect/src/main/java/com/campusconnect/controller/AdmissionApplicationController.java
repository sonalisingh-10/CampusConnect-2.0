
package com.campusconnect.controller;

import com.campusconnect.dto.AdmissionApplicationRequest;
import com.campusconnect.dto.AdmissionApplicationResponse;
import com.campusconnect.entity.AdmissionStatus;
import com.campusconnect.service.AdmissionApplicationService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admission-applications")
public class AdmissionApplicationController {

    private final AdmissionApplicationService admissionApplicationService;

    public AdmissionApplicationController(
            AdmissionApplicationService admissionApplicationService) {
        this.admissionApplicationService = admissionApplicationService;
    }

    // Apply for admission
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AdmissionApplicationResponse applyForAdmission(
            @Valid @RequestBody AdmissionApplicationRequest request) {

        return admissionApplicationService.applyForAdmission(request);
    }

    // Get application by ID
    @GetMapping("/{id}")
    public AdmissionApplicationResponse getApplicationById(
            @PathVariable Long id) {

        return admissionApplicationService.getApplicationById(id);
    }

    // Get all applications accessible to the logged-in user
    @GetMapping
    public List<AdmissionApplicationResponse> getAllApplications() {

        return admissionApplicationService.getAllApplications();
    }

    // Update application status
    @PutMapping("/{id}/status")
    public AdmissionApplicationResponse updateStatus(
            @PathVariable Long id,
            @RequestParam(required = true) AdmissionStatus status) {

        return admissionApplicationService.updateStatus(id, status);
    }
}
