package com.campusconnect.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "commissions")
public class Commission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "admission_application_id", nullable = false, unique = true)
    private AdmissionApplication admissionApplication;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CommissionType commissionType;

    private Double commissionRate;

    @Column(nullable = false)
    private Double commissionAmount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CommissionStatus paymentStatus;

    @Column(nullable = false)
    private LocalDateTime generatedAt;

    private LocalDateTime paidAt;

    public Commission() {
    }

    @PrePersist
    protected void onCreate() {
        generatedAt = LocalDateTime.now();

        if (paymentStatus == null) {
            paymentStatus = CommissionStatus.PENDING;
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public AdmissionApplication getAdmissionApplication() {
        return admissionApplication;
    }

    public void setAdmissionApplication(AdmissionApplication admissionApplication) {
        this.admissionApplication = admissionApplication;
    }

    public CommissionType getCommissionType() {
        return commissionType;
    }

    public void setCommissionType(CommissionType commissionType) {
        this.commissionType = commissionType;
    }

    public Double getCommissionRate() {
        return commissionRate;
    }

    public void setCommissionRate(Double commissionRate) {
        this.commissionRate = commissionRate;
    }

    public Double getCommissionAmount() {
        return commissionAmount;
    }

    public void setCommissionAmount(Double commissionAmount) {
        this.commissionAmount = commissionAmount;
    }

    public CommissionStatus getPaymentStatus() {
        return paymentStatus;
    }

    public void setPaymentStatus(CommissionStatus paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public LocalDateTime getGeneratedAt() {
        return generatedAt;
    }

    public void setGeneratedAt(LocalDateTime generatedAt) {
        this.generatedAt = generatedAt;
    }

    public LocalDateTime getPaidAt() {
        return paidAt;
    }

    public void setPaidAt(LocalDateTime paidAt) {
        this.paidAt = paidAt;
    }
}