package com.campusconnect.dto;

import com.campusconnect.entity.AdmissionStatus;

import java.time.LocalDateTime;

public class AdmissionApplicationResponse {

    private Long id;

    private Long studentId;
    private String studentName;

    private Long collegeId;
    private String collegeName;

    private Long courseId;
    private String courseName;

    private AdmissionStatus status;
    private LocalDateTime appliedAt;
    private LocalDateTime acceptedAt;

    public AdmissionApplicationResponse() {
    }

    public AdmissionApplicationResponse(
            Long id,
            Long studentId,
            String studentName,
            Long collegeId,
            String collegeName,
            Long courseId,
            String courseName,
            AdmissionStatus status,
            LocalDateTime appliedAt,
            LocalDateTime acceptedAt) {

        this.id = id;
        this.studentId = studentId;
        this.studentName = studentName;
        this.collegeId = collegeId;
        this.collegeName = collegeName;
        this.courseId = courseId;
        this.courseName = courseName;
        this.status = status;
        this.appliedAt = appliedAt;
        this.acceptedAt = acceptedAt;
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

    public Long getCollegeId() {
        return collegeId;
    }

    public String getCollegeName() {
        return collegeName;
    }

    public Long getCourseId() {
        return courseId;
    }

    public String getCourseName() {
        return courseName;
    }

    public AdmissionStatus getStatus() {
        return status;
    }

    public LocalDateTime getAppliedAt() {
        return appliedAt;
    }

    public LocalDateTime getAcceptedAt() {
        return acceptedAt;
    }
}