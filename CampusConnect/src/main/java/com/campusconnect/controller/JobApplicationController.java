package com.campusconnect.controller;

import com.campusconnect.dto.JobApplicationRequest;
import com.campusconnect.dto.JobApplicationResponse;
import com.campusconnect.entity.ApplicationStatus;
import com.campusconnect.service.JobApplicationService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/job-applications")
public class JobApplicationController {

    private final JobApplicationService jobApplicationService;

    public JobApplicationController(
            JobApplicationService jobApplicationService) {
        this.jobApplicationService = jobApplicationService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public JobApplicationResponse applyForJob(
            @RequestBody JobApplicationRequest request) {

        return jobApplicationService.applyForJob(request);
    }

    @GetMapping("/{id}")
    public JobApplicationResponse getApplicationById(
            @PathVariable Long id) {

        return jobApplicationService.getApplicationById(id);
    }

    @GetMapping
    public List<JobApplicationResponse> getAllApplications() {

        return jobApplicationService.getAllApplications();
    }

    @PutMapping("/{id}/status")
    public JobApplicationResponse updateStatus(
            @PathVariable Long id,
            @RequestParam ApplicationStatus status) {

        return jobApplicationService.updateStatus(id, status);
    }
}