package com.campusconnect.controller;

import com.campusconnect.dto.JobCreateRequest;
import com.campusconnect.dto.JobResponse;
import com.campusconnect.service.JobService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public JobResponse createJob(
            @RequestBody JobCreateRequest request) {

        return jobService.createJob(request);
    }

    @GetMapping
    public List<JobResponse> getAllOpenJobs() {
        return jobService.getAllOpenJobs();
    }

    @GetMapping("/{id}")
    public JobResponse getJobById(@PathVariable Long id) {
        return jobService.getJobById(id);
    }
}