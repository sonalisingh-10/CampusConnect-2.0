package com.campusconnect.service;

import com.campusconnect.dto.CommissionResponse;
import com.campusconnect.entity.Commission;
import com.campusconnect.entity.CommissionStatus;
import com.campusconnect.entity.CommissionType;
import com.campusconnect.entity.AdmissionApplication;
import com.campusconnect.repository.CommissionRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CommissionService {

    private final CommissionRepository commissionRepository;

    public CommissionService(CommissionRepository commissionRepository) {
        this.commissionRepository = commissionRepository;
    }

    public CommissionResponse createCommission(
            AdmissionApplication application,
            double commissionRate) {

        double courseFee = application.getCourse().getFees();

        double commissionAmount =
                (courseFee * commissionRate) / 100.0;

        Commission commission = new Commission();

        commission.setAdmissionApplication(application);
        commission.setCommissionType(CommissionType.PERCENTAGE);
        commission.setCommissionRate(commissionRate);
        commission.setCommissionAmount(commissionAmount);
        commission.setPaymentStatus(CommissionStatus.PENDING);
        commission.setGeneratedAt(LocalDateTime.now());

        Commission savedCommission =
                commissionRepository.save(commission);

        return mapToResponse(savedCommission);
    }

    public CommissionResponse getCommissionById(Long id) {

        Commission commission =
                commissionRepository.findById(id)
                        .orElseThrow(() ->
                                new RuntimeException("Commission not found"));

        return mapToResponse(commission);
    }

    public List<CommissionResponse> getAllCommissions() {

        return commissionRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public CommissionResponse markAsPaid(Long id) {

        Commission commission = getCommissionByIdEntity(id);

        commission.setPaymentStatus(CommissionStatus.PAID);
        commission.setPaidAt(LocalDateTime.now());

        Commission updatedCommission =
                commissionRepository.save(commission);

        return mapToResponse(updatedCommission);
    }

    private Commission getCommissionByIdEntity(Long id) {

        return commissionRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Commission not found"));
    }

    private CommissionResponse mapToResponse(
            Commission commission) {

        AdmissionApplication application =
                commission.getAdmissionApplication();

        return new CommissionResponse(
                commission.getId(),
                application.getId(),
                application.getStudent().getId(),
                application.getStudent().getUser().getName(),
                application.getCollege().getId(),
                application.getCollege().getCollegeName(),
                application.getCourse().getId(),
                application.getCourse().getCourseName(),
                commission.getCommissionType(),
                commission.getCommissionRate(),
                commission.getCommissionAmount(),
                commission.getPaymentStatus(),
                commission.getGeneratedAt(),
                commission.getPaidAt()
        );
    }
}