package com.campusconnect.repository;

import com.campusconnect.entity.Job;
import com.campusconnect.entity.JobStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface JobRepository
        extends JpaRepository<Job, Long> {

    @Query("""
            SELECT j
            FROM Job j
            WHERE j.status = :status
              AND (
                    LOWER(j.title) LIKE LOWER(CONCAT('%', :keyword, '%'))
                 OR LOWER(j.description) LIKE LOWER(CONCAT('%', :keyword, '%'))
                 OR LOWER(j.requiredSkills) LIKE LOWER(CONCAT('%', :keyword, '%'))
                 OR LOWER(j.eligibility) LIKE LOWER(CONCAT('%', :keyword, '%'))
              )
            ORDER BY j.createdAt DESC
            """)
    List<Job> searchOpenJobs(
            @Param("keyword") String keyword,
            @Param("status") JobStatus status
    );

    List<Job> findByRecruiter_User_EmailOrderByCreatedAtDesc(
            String email
    );
}