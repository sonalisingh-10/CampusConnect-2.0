package com.campusconnect.repository;

import com.campusconnect.entity.JobApplication;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface JobApplicationRepository
        extends JpaRepository<JobApplication, Long> {

    boolean existsByStudent_IdAndJob_Id(
            Long studentId,
            Long jobId
    );

    List<JobApplication>
    findByStudent_User_EmailOrderByAppliedAtDesc(
            String email
    );

    List<JobApplication>
    findByJob_Recruiter_User_EmailOrderByAppliedAtDesc(
            String recruiterEmail
    );
}