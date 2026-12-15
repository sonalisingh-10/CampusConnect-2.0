package com.campusconnect.service;

import com.campusconnect.dto.JobCreateRequest;
import com.campusconnect.dto.JobResponse;
import com.campusconnect.entity.Job;
import com.campusconnect.entity.JobStatus;
import com.campusconnect.entity.RecruiterProfile;
import com.campusconnect.exception.ForbiddenException;
import com.campusconnect.exception.NotFoundException;
import com.campusconnect.repository.JobRepository;
import com.campusconnect.repository.RecruiterProfileRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class JobService {

    private final JobRepository jobRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final CurrentUserService currentUserService;

    public JobService(
            JobRepository jobRepository,
            RecruiterProfileRepository recruiterProfileRepository,
            CurrentUserService currentUserService) {

        this.jobRepository = jobRepository;
        this.recruiterProfileRepository = recruiterProfileRepository;
        this.currentUserService = currentUserService;
    }

    public JobResponse createJob(JobCreateRequest request) {

        RecruiterProfile recruiter =
                recruiterProfileRepository.findById(request.getRecruiterId())
                        .orElseThrow(() ->
                                new NotFoundException("Recruiter not found"));

        Long currentUserId =
                currentUserService.getCurrentUserId();

        Long recruiterOwnerUserId =
                recruiter.getUser().getId();

        if (!recruiterOwnerUserId.equals(currentUserId)) {
            throw new ForbiddenException(
                    "You are not authorized to create a job for this recruiter"
            );
        }

        Job job = new Job();

        job.setRecruiter(recruiter);
        job.setTitle(request.getTitle());
        job.setDescription(request.getDescription());
        job.setLocation(request.getLocation());
        job.setJobType(request.getJobType());
        job.setSalary(request.getSalary());
        job.setRequiredSkills(request.getRequiredSkills());
        job.setEligibility(request.getEligibility());
        job.setExperience(request.getExperience());
        job.setStatus(JobStatus.OPEN);

        Job savedJob = jobRepository.save(job);

        return mapToResponse(savedJob);
    }

    public JobResponse getJobById(Long id) {

        Job job = jobRepository.findById(id)
                .orElseThrow(() ->
                        new NotFoundException("Job not found"));

        return mapToResponse(job);
    }

    public List<JobResponse> getAllOpenJobs() {

        return jobRepository.findAll()
                .stream()
                .filter(job -> job.getStatus() == JobStatus.OPEN)
                .map(this::mapToResponse)
                .toList();
    }

    private JobResponse mapToResponse(Job job) {

        return new JobResponse(
                job.getId(),
                job.getRecruiter().getId(),
                job.getRecruiter().getCompanyName(),
                job.getTitle(),
                job.getDescription(),
                job.getLocation(),
                job.getJobType(),
                job.getSalary(),
                job.getRequiredSkills(),
                job.getEligibility(),
                job.getExperience(),
                job.getStatus(),
                job.getCreatedAt()
        );
    }

    public Job updateJob(Job job) {
        return jobRepository.save(job);
    }

    public void closeJob(Long id) {

        Job job = jobRepository.findById(id)
                .orElseThrow(() ->
                        new NotFoundException("Job not found"));

        job.setStatus(JobStatus.CLOSED);

        jobRepository.save(job);
    }
}