package com.campusconnect.service;

import com.campusconnect.dto.JobApplicationRequest;
import com.campusconnect.dto.JobApplicationResponse;
import com.campusconnect.entity.ApplicationStatus;
import com.campusconnect.entity.Job;
import com.campusconnect.entity.JobApplication;
import com.campusconnect.entity.JobStatus;
import com.campusconnect.entity.Role;
import com.campusconnect.entity.StudentProfile;
import com.campusconnect.exception.ConflictException;
import com.campusconnect.exception.ForbiddenException;
import com.campusconnect.exception.NotFoundException;
import com.campusconnect.repository.JobApplicationRepository;
import com.campusconnect.repository.JobRepository;
import com.campusconnect.repository.StudentProfileRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class JobApplicationService {

    private final JobApplicationRepository jobApplicationRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final JobRepository jobRepository;
    private final CurrentUserService currentUserService;

    public JobApplicationService(
            JobApplicationRepository jobApplicationRepository,
            StudentProfileRepository studentProfileRepository,
            JobRepository jobRepository,
            CurrentUserService currentUserService) {

        this.jobApplicationRepository = jobApplicationRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.jobRepository = jobRepository;
        this.currentUserService = currentUserService;
    }

    public JobApplicationResponse applyForJob(
            JobApplicationRequest request) {

        StudentProfile student =
                studentProfileRepository.findById(request.getStudentId())
                        .orElseThrow(() ->
                                new NotFoundException("Student not found"));

        Long currentUserId =
                currentUserService.getCurrentUserId();

        Long studentOwnerUserId =
                student.getUser().getId();

        if (!studentOwnerUserId.equals(currentUserId)) {
            throw new ForbiddenException(
                    "You are not authorized to apply for a job using this student profile"
            );
        }

        Job job =
                jobRepository.findById(request.getJobId())
                        .orElseThrow(() ->
                                new NotFoundException("Job not found"));

        if (job.getStatus() != JobStatus.OPEN) {
            throw new ConflictException(
                    "Job is not open for applications"
            );
        }

        if (jobApplicationRepository.existsByStudent_IdAndJob_Id(
                request.getStudentId(),
                request.getJobId())) {

            throw new ConflictException(
                    "Student has already applied for this job"
            );
        }

        JobApplication application = new JobApplication();

        application.setStudent(student);
        application.setJob(job);
        application.setStatus(ApplicationStatus.APPLIED);
        application.setAppliedAt(LocalDateTime.now());

        JobApplication savedApplication =
                jobApplicationRepository.save(application);

        return mapToResponse(savedApplication);
    }

    public JobApplicationResponse getApplicationById(Long id) {

        JobApplication application =
                jobApplicationRepository.findById(id)
                        .orElseThrow(() ->
                                new NotFoundException(
                                        "Job application not found"));

        Long currentUserId =
                currentUserService.getCurrentUserId();

        Role currentRole =
                currentUserService.getCurrentUser().getRole();

        boolean isAdmin =
                currentRole == Role.ADMIN;

        boolean isStudentOwner =
                application.getStudent()
                        .getUser()
                        .getId()
                        .equals(currentUserId);

        boolean isRecruiterOwner =
                application.getJob()
                        .getRecruiter()
                        .getUser()
                        .getId()
                        .equals(currentUserId);

        if (!isAdmin && !isStudentOwner && !isRecruiterOwner) {
            throw new ForbiddenException(
                    "You are not authorized to view this job application"
            );
        }

        return mapToResponse(application);
    }

    public List<JobApplicationResponse> getAllApplications() {

        Long currentUserId =
                currentUserService.getCurrentUserId();

        Role currentRole =
                currentUserService.getCurrentUser().getRole();

        return jobApplicationRepository.findAll()
                .stream()
                .filter(application -> {

                    if (currentRole == Role.ADMIN) {
                        return true;
                    }

                    if (currentRole == Role.STUDENT) {
                        return application.getStudent()
                                .getUser()
                                .getId()
                                .equals(currentUserId);
                    }

                    if (currentRole == Role.RECRUITER) {
                        return application.getJob()
                                .getRecruiter()
                                .getUser()
                                .getId()
                                .equals(currentUserId);
                    }

                    return false;
                })
                .map(this::mapToResponse)
                .toList();
    }

    public JobApplicationResponse updateStatus(
            Long id,
            ApplicationStatus status) {

        JobApplication application =
                jobApplicationRepository.findById(id)
                        .orElseThrow(() ->
                                new NotFoundException(
                                        "Job application not found"));

        Long currentUserId =
                currentUserService.getCurrentUserId();

        Role currentRole =
                currentUserService.getCurrentUser().getRole();

        boolean isAdmin =
                currentRole == Role.ADMIN;

        boolean isRecruiterOwner =
                application.getJob()
                        .getRecruiter()
                        .getUser()
                        .getId()
                        .equals(currentUserId);

        if (!isAdmin && !isRecruiterOwner) {
            throw new ForbiddenException(
                    "You are not authorized to update this job application"
            );
        }

        application.setStatus(status);

        JobApplication updatedApplication =
                jobApplicationRepository.save(application);

        return mapToResponse(updatedApplication);
    }

    private JobApplicationResponse mapToResponse(
            JobApplication application) {

        return new JobApplicationResponse(
                application.getId(),
                application.getStudent().getId(),
                application.getStudent().getUser().getName(),
                application.getJob().getId(),
                application.getJob().getTitle(),
                application.getJob().getRecruiter().getCompanyName(),
                application.getStatus(),
                application.getAppliedAt(),
                application.getMatchScore()
        );
    }
}