package com.campusconnect.controller;

import com.campusconnect.dto.CompanyResponse;
import com.campusconnect.dto.RecruiterRegistrationRequest;
import com.campusconnect.dto.RecruiterRegistrationResponse;
import com.campusconnect.service.RecruiterRegistrationService;
import com.campusconnect.service.RecruiterProfileService;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recruiters")
public class RecruiterController {

    private final RecruiterRegistrationService recruiterRegistrationService;
    private final RecruiterProfileService recruiterProfileService;

    public RecruiterController(
            RecruiterRegistrationService recruiterRegistrationService,
            RecruiterProfileService recruiterProfileService) {

        this.recruiterRegistrationService = recruiterRegistrationService;
        this.recruiterProfileService = recruiterProfileService;
    }

    // Recruiter Registration
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public RecruiterRegistrationResponse registerRecruiter(
            @Valid @RequestBody RecruiterRegistrationRequest request) {

        return recruiterRegistrationService.registerRecruiter(request);
    }

    // Get All Companies
    @GetMapping
    public List<CompanyResponse> getAllCompanies() {
        return recruiterProfileService.getAllCompanies();
    }

    // Search Companies
    @GetMapping("/search")
    public List<CompanyResponse> searchCompanies(
            @RequestParam(required = false) String query) {

        return recruiterProfileService.searchCompanies(query);
    }

    // Get Company By ID
    @GetMapping("/{id}")
    public CompanyResponse getCompanyById(@PathVariable Long id) {
        return recruiterProfileService.getCompanyById(id);
    }
}