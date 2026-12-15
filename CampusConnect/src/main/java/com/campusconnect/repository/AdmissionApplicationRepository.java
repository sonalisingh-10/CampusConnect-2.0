
package com.campusconnect.repository;

import com.campusconnect.entity.AdmissionApplication;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AdmissionApplicationRepository
        extends JpaRepository<AdmissionApplication, Long> {

    boolean existsByStudent_IdAndCollege_IdAndCourse_Id(
            Long studentId,
            Long collegeId,
            Long courseId
    );

    // Find applications submitted by a student
    List<AdmissionApplication>
    findByStudent_User_EmailOrderByAppliedAtDesc(
            String email
    );

    // Find applications belonging to a student user
    List<AdmissionApplication>
    findByStudent_User_IdOrderByAppliedAtDesc(
            Long userId
    );

    // Find applications received by a college user
    List<AdmissionApplication>
    findByCollege_User_IdOrderByAppliedAtDesc(
            Long userId
    );
}
