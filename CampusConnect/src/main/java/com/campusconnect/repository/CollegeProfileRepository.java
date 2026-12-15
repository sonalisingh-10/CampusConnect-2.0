package com.campusconnect.repository;

import com.campusconnect.entity.CollegeProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CollegeProfileRepository
        extends JpaRepository<CollegeProfile, Long> {

    Optional<CollegeProfile> findByUser_Email(String email);

    List<CollegeProfile> findByCollegeNameContainingIgnoreCase(String collegeName);

    List<CollegeProfile> findByLocationContainingIgnoreCase(String location);

    @Query("""
            SELECT c FROM CollegeProfile c
            WHERE LOWER(c.collegeName) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(c.location) LIKE LOWER(CONCAT('%', :query, '%'))
            """)
    List<CollegeProfile> searchByNameOrLocation(
            @Param("query") String query
    );
}