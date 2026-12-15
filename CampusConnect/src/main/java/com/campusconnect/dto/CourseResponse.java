package com.campusconnect.dto;

public class CourseResponse {

    private Long id;
    private Long collegeId;
    private String collegeName;

    private String courseName;
    private String department;
    private String duration;
    private Double fees;
    private String eligibility;

    public CourseResponse() {
    }

    public CourseResponse(
            Long id,
            Long collegeId,
            String collegeName,
            String courseName,
            String department,
            String duration,
            Double fees,
            String eligibility) {

        this.id = id;
        this.collegeId = collegeId;
        this.collegeName = collegeName;
        this.courseName = courseName;
        this.department = department;
        this.duration = duration;
        this.fees = fees;
        this.eligibility = eligibility;
    }

    public Long getId() {
        return id;
    }

    public Long getCollegeId() {
        return collegeId;
    }

    public String getCollegeName() {
        return collegeName;
    }

    public String getCourseName() {
        return courseName;
    }

    public String getDepartment() {
        return department;
    }

    public String getDuration() {
        return duration;
    }

    public Double getFees() {
        return fees;
    }

    public String getEligibility() {
        return eligibility;
    }
}