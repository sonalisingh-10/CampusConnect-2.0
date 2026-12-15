package com.campusconnect.repository;

import com.campusconnect.entity.Commission;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CommissionRepository
        extends JpaRepository<Commission, Long> {

    boolean existsByAdmissionApplication_Id(Long admissionApplicationId);
}