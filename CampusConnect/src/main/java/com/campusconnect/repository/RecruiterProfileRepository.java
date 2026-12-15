package com.campusconnect.repository;

import com.campusconnect.entity.RecruiterProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface RecruiterProfileRepository
        extends JpaRepository<RecruiterProfile, Long> {

    Optional<RecruiterProfile> findByUser_Email(String email);

    List<RecruiterProfile> findByCompanyNameContainingIgnoreCase(String companyName);

    List<RecruiterProfile> findByLocationContainingIgnoreCase(String location);

    List<RecruiterProfile> findByIndustryContainingIgnoreCase(String industry);

    @Query("""
        SELECT r FROM RecruiterProfile r
        WHERE LOWER(r.companyName) LIKE LOWER(CONCAT('%', :query, '%'))
           OR LOWER(r.location) LIKE LOWER(CONCAT('%', :query, '%'))
           OR LOWER(r.industry) LIKE LOWER(CONCAT('%', :query, '%'))
        """)
    List<RecruiterProfile> searchCompanies(@Param("query") String query);
}
