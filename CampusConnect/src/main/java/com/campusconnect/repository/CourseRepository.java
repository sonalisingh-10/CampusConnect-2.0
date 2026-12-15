package com.campusconnect.repository;

import com.campusconnect.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CourseRepository
        extends JpaRepository<Course, Long> {

    @Query("""
            SELECT c
            FROM Course c
            WHERE LOWER(c.courseName) LIKE LOWER(CONCAT('%', :keyword, '%'))
               OR LOWER(c.department) LIKE LOWER(CONCAT('%', :keyword, '%'))
               OR LOWER(c.eligibility) LIKE LOWER(CONCAT('%', :keyword, '%'))
            ORDER BY c.courseName
            """)
    List<Course> searchCourses(
            @Param("keyword") String keyword
    );
    List<Course> findByCollege_Id(Long collegeId);
}