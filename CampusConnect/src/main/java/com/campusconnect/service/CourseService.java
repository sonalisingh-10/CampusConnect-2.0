package com.campusconnect.service;

import com.campusconnect.dto.CourseCreateRequest;
import com.campusconnect.dto.CourseResponse;
import com.campusconnect.entity.CollegeProfile;
import com.campusconnect.entity.Course;
import com.campusconnect.exception.ForbiddenException;
import com.campusconnect.exception.NotFoundException;
import com.campusconnect.repository.CollegeProfileRepository;
import com.campusconnect.repository.CourseRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CourseService {

    private final CourseRepository courseRepository;
    private final CollegeProfileRepository collegeProfileRepository;
    private final CurrentUserService currentUserService;

    public CourseService(
            CourseRepository courseRepository,
            CollegeProfileRepository collegeProfileRepository,
            CurrentUserService currentUserService) {

        this.courseRepository = courseRepository;
        this.collegeProfileRepository = collegeProfileRepository;
        this.currentUserService = currentUserService;
    }

    public CourseResponse createCourse(CourseCreateRequest request) {

        CollegeProfile college =
                collegeProfileRepository.findById(request.getCollegeId())
                        .orElseThrow(() ->
                                new NotFoundException("College not found"));

        Long currentUserId =
                currentUserService.getCurrentUserId();

        Long collegeOwnerUserId =
                college.getUser().getId();

        if (!collegeOwnerUserId.equals(currentUserId)) {
            throw new ForbiddenException(
                    "You are not authorized to create a course for this college"
            );
        }

        Course course = new Course();

        course.setCollege(college);
        course.setCourseName(request.getCourseName());
        course.setDepartment(request.getDepartment());
        course.setDuration(request.getDuration());
        course.setFees(request.getFees());
        course.setEligibility(request.getEligibility());

        Course savedCourse =
                courseRepository.save(course);

        return mapToResponse(savedCourse);
    }

    public CourseResponse getCourseById(Long id) {

        Course course =
                courseRepository.findById(id)
                        .orElseThrow(() ->
                                new NotFoundException("Course not found"));

        return mapToResponse(course);
    }

    public List<CourseResponse> getAllCourses() {

        return courseRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }
    public List<CourseResponse> getCoursesByCollege(Long collegeId) {

        if (!collegeProfileRepository.existsById(collegeId)) {
            throw new NotFoundException("College not found");
        }

        return courseRepository.findByCollege_Id(collegeId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    private CourseResponse mapToResponse(Course course) {

        return new CourseResponse(
                course.getId(),
                course.getCollege().getId(),
                course.getCollege().getCollegeName(),
                course.getCourseName(),
                course.getDepartment(),
                course.getDuration(),
                course.getFees(),
                course.getEligibility()
        );
    }

    public Course updateCourse(Course course) {
        return courseRepository.save(course);
    }

    public void deleteCourse(Long id) {

        if (!courseRepository.existsById(id)) {
            throw new NotFoundException("Course not found");
        }

        courseRepository.deleteById(id);
    }
}