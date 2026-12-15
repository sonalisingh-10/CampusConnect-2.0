package com.campusconnect.dto;

import com.campusconnect.entity.JobStatus;

import java.time.LocalDateTime;

public class JobResponse {

    private Long id;

    private Long recruiterId;
    private String companyName;

    private String title;
    private String description;
    private String location;
    private String jobType;
    private Double salary;
    private String requiredSkills;
    private String eligibility;
    private String experience;

    private JobStatus status;
    private LocalDateTime createdAt;

    public JobResponse() {
    }

    public JobResponse(
            Long id,
            Long recruiterId,
            String companyName,
            String title,
            String description,
            String location,
            String jobType,
            Double salary,
            String requiredSkills,
            String eligibility,
            String experience,
            JobStatus status,
            LocalDateTime createdAt) {

        this.id = id;
        this.recruiterId = recruiterId;
        this.companyName = companyName;
        this.title = title;
        this.description = description;
        this.location = location;
        this.jobType = jobType;
        this.salary = salary;
        this.requiredSkills = requiredSkills;
        this.eligibility = eligibility;
        this.experience = experience;
        this.status = status;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public Long getRecruiterId() {
        return recruiterId;
    }

    public String getCompanyName() {
        return companyName;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public String getLocation() {
        return location;
    }

    public String getJobType() {
        return jobType;
    }

    public Double getSalary() {
        return salary;
    }

    public String getRequiredSkills() {
        return requiredSkills;
    }

    public String getEligibility() {
        return eligibility;
    }

    public String getExperience() {
        return experience;
    }

    public JobStatus getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}