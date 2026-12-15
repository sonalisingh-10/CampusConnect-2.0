package com.campusconnect.dto;

import com.campusconnect.entity.CommissionStatus;
import com.campusconnect.entity.CommissionType;

import java.time.LocalDateTime;

public class CommissionResponse {

    private Long id;

    private Long admissionApplicationId;

    private Long studentId;
    private String studentName;

    private Long collegeId;
    private String collegeName;

    private Long courseId;
    private String courseName;

    private CommissionType commissionType;
    private Double commissionRate;
    private Double commissionAmount;

    private CommissionStatus paymentStatus;

    private LocalDateTime generatedAt;
    private LocalDateTime paidAt;

    public CommissionResponse() {
    }

    public CommissionResponse(
            Long id,
            Long admissionApplicationId,
            Long studentId,
            String studentName,
            Long collegeId,
            String collegeName,
            Long courseId,
            String courseName,
            CommissionType commissionType,
            Double commissionRate,
            Double commissionAmount,
            CommissionStatus paymentStatus,
            LocalDateTime generatedAt,
            LocalDateTime paidAt) {

        this.id = id;
        this.admissionApplicationId = admissionApplicationId;
        this.studentId = studentId;
        this.studentName = studentName;
        this.collegeId = collegeId;
        this.collegeName = collegeName;
        this.courseId = courseId;
        this.courseName = courseName;
        this.commissionType = commissionType;
        this.commissionRate = commissionRate;
        this.commissionAmount = commissionAmount;
        this.paymentStatus = paymentStatus;
        this.generatedAt = generatedAt;
        this.paidAt = paidAt;
    }

    public Long getId() {
        return id;
    }

    public Long getAdmissionApplicationId() {
        return admissionApplicationId;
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

    public CommissionType getCommissionType() {
        return commissionType;
    }

    public Double getCommissionRate() {
        return commissionRate;
    }

    public Double getCommissionAmount() {
        return commissionAmount;
    }

    public CommissionStatus getPaymentStatus() {
        return paymentStatus;
    }

    public LocalDateTime getGeneratedAt() {
        return generatedAt;
    }

    public LocalDateTime getPaidAt() {
        return paidAt;
    }
}