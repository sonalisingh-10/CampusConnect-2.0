package com.campusconnect.dto;

import com.campusconnect.entity.ApplicationStatus;

import java.time.LocalDateTime;

public class JobApplicationResponse {

    private Long id;

    private Long studentId;
    private String studentName;

    private Long jobId;
    private String jobTitle;
    private String companyName;

    private ApplicationStatus status;
    private LocalDateTime appliedAt;
    private Double matchScore;

    public JobApplicationResponse() {
    }

    public JobApplicationResponse(
            Long id,
            Long studentId,
            String studentName,
            Long jobId,
            String jobTitle,
            String companyName,
            ApplicationStatus status,
            LocalDateTime appliedAt,
            Double matchScore) {

        this.id = id;
        this.studentId = studentId;
        this.studentName = studentName;
        this.jobId = jobId;
        this.jobTitle = jobTitle;
        this.companyName = companyName;
        this.status = status;
        this.appliedAt = appliedAt;
        this.matchScore = matchScore;
    }

    public Long getId() {
        return id;
    }

    public Long getStudentId() {
        return studentId;
    }

    public String getStudentName() {
        return studentName;
    }

    public Long getJobId() {
        return jobId;
    }

    public String getJobTitle() {
        return jobTitle;
    }

    public String getCompanyName() {
        return companyName;
    }

    public ApplicationStatus getStatus() {
        return status;
    }

    public LocalDateTime getAppliedAt() {
        return appliedAt;
    }

    public Double getMatchScore() {
        return matchScore;
    }
}