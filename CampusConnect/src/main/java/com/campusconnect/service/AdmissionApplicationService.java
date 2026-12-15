
package com.campusconnect.service;

import com.campusconnect.dto.AdmissionApplicationRequest;
import com.campusconnect.dto.AdmissionApplicationResponse;
import com.campusconnect.entity.AdmissionApplication;
import com.campusconnect.entity.AdmissionStatus;
import com.campusconnect.entity.CollegeProfile;
import com.campusconnect.entity.Course;
import com.campusconnect.entity.Role;
import com.campusconnect.entity.StudentProfile;
import com.campusconnect.exception.ConflictException;
import com.campusconnect.exception.ForbiddenException;
import com.campusconnect.exception.NotFoundException;
import com.campusconnect.repository.AdmissionApplicationRepository;
import com.campusconnect.repository.CollegeProfileRepository;
import com.campusconnect.repository.CommissionRepository;
import com.campusconnect.repository.CourseRepository;
import com.campusconnect.repository.StudentProfileRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AdmissionApplicationService {

    private final AdmissionApplicationRepository admissionApplicationRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final CollegeProfileRepository collegeProfileRepository;
    private final CourseRepository courseRepository;
    private final CommissionService commissionService;
    private final CommissionRepository commissionRepository;
    private final CurrentUserService currentUserService;

    public AdmissionApplicationService(
            AdmissionApplicationRepository admissionApplicationRepository,
            StudentProfileRepository studentProfileRepository,
            CollegeProfileRepository collegeProfileRepository,
            CourseRepository courseRepository,
            CommissionService commissionService,
            CommissionRepository commissionRepository,
            CurrentUserService currentUserService) {

        this.admissionApplicationRepository = admissionApplicationRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.collegeProfileRepository = collegeProfileRepository;
        this.courseRepository = courseRepository;
        this.commissionService = commissionService;
        this.commissionRepository = commissionRepository;
        this.currentUserService = currentUserService;
    }

    // Apply for admission
    @Transactional
    public AdmissionApplicationResponse applyForAdmission(
            AdmissionApplicationRequest request) {

        StudentProfile student =
                studentProfileRepository.findById(request.getStudentId())
                        .orElseThrow(() ->
                                new NotFoundException("Student not found"));

        Long currentUserId = currentUserService.getCurrentUserId();

        if (!student.getUser().getId().equals(currentUserId)) {
            throw new ForbiddenException(
                    "You are not authorized to apply using this student profile");
        }

        CollegeProfile college =
                collegeProfileRepository.findById(request.getCollegeId())
                        .orElseThrow(() ->
                                new NotFoundException("College not found"));

        Course course =
                courseRepository.findById(request.getCourseId())
                        .orElseThrow(() ->
                                new NotFoundException("Course not found"));

        if (!course.getCollege().getId().equals(college.getId())) {
            throw new ConflictException(
                    "Course does not belong to selected college");
        }

        if (admissionApplicationRepository
                .existsByStudent_IdAndCollege_IdAndCourse_Id(
                        student.getId(),
                        college.getId(),
                        course.getId())) {

            throw new ConflictException(
                    "Student has already applied for this course");
        }

        AdmissionApplication application = new AdmissionApplication();

        application.setStudent(student);
        application.setCollege(college);
        application.setCourse(course);
        application.setStatus(AdmissionStatus.APPLIED);
        application.setAppliedAt(LocalDateTime.now());

        AdmissionApplication savedApplication =
                admissionApplicationRepository.save(application);

        return mapToResponse(savedApplication);
    }

    // Get application by ID
    @Transactional(readOnly = true)
    public AdmissionApplicationResponse getApplicationById(Long id) {

        AdmissionApplication application =
                admissionApplicationRepository.findById(id)
                        .orElseThrow(() ->
                                new NotFoundException(
                                        "Admission application not found"));

        validateViewAccess(application);

        return mapToResponse(application);
    }

    // Get all applications accessible to the logged-in user
    @Transactional(readOnly = true)
    public List<AdmissionApplicationResponse> getAllApplications() {

        Long currentUserId = currentUserService.getCurrentUserId();

        Role currentRole =
                currentUserService.getCurrentUser().getRole();

        List<AdmissionApplication> applications;

        if (currentRole == Role.ADMIN) {

            applications = admissionApplicationRepository.findAll();

        } else if (currentRole == Role.STUDENT) {

            applications =
                    admissionApplicationRepository
                            .findByStudent_User_IdOrderByAppliedAtDesc(
                                    currentUserId
                            );

        } else if (currentRole == Role.COLLEGE) {

            applications =
                    admissionApplicationRepository
                            .findByCollege_User_IdOrderByAppliedAtDesc(
                                    currentUserId
                            );

        } else {

            throw new ForbiddenException(
                    "You are not authorized to view admission applications"
            );
        }

        return applications.stream()
                .map(this::mapToResponse)
                .toList();
    }


    // Update application status
    @Transactional
    public AdmissionApplicationResponse updateStatus(
            Long id,
            AdmissionStatus status) {

        if (status == null) {
            throw new ConflictException("Application status is required");
        }

        AdmissionApplication application =
                admissionApplicationRepository.findById(id)
                        .orElseThrow(() ->
                                new NotFoundException(
                                        "Admission application not found"));

        Long currentUserId = currentUserService.getCurrentUserId();

        Role currentRole =
                currentUserService.getCurrentUser().getRole();

        boolean isAdmin = currentRole == Role.ADMIN;

        boolean isCollegeOwner =
                currentRole == Role.COLLEGE
                        && application.getCollege()
                        .getUser()
                        .getId()
                        .equals(currentUserId);

        if (!isAdmin && !isCollegeOwner) {
            throw new ForbiddenException(
                    "You are not authorized to update this admission application");
        }

        AdmissionStatus currentStatus = application.getStatus();

        // Prevent updating an application that is already in the same status
        if (currentStatus == status) {
            throw new ConflictException(
                    "Application already has this status");
        }

        // Allow only valid status transitions
        boolean validTransition =
                (currentStatus == AdmissionStatus.APPLIED
                        && status == AdmissionStatus.UNDER_REVIEW)
                        ||
                        (currentStatus == AdmissionStatus.UNDER_REVIEW
                                && (status == AdmissionStatus.ACCEPTED
                                || status == AdmissionStatus.REJECTED));

        if (!validTransition) {
            throw new ConflictException(
                    "Invalid status transition from "
                            + currentStatus + " to " + status);
        }

        application.setStatus(status);

        if (status == AdmissionStatus.ACCEPTED) {

            application.setAcceptedAt(LocalDateTime.now());

            AdmissionApplication updatedApplication =
                    admissionApplicationRepository.save(application);

            boolean commissionExists =
                    commissionRepository.existsByAdmissionApplication_Id(
                            updatedApplication.getId());

            if (!commissionExists) {
                commissionService.createCommission(
                        updatedApplication,
                        5.0
                );
            }

            return mapToResponse(updatedApplication);
        }

        if (status == AdmissionStatus.REJECTED) {
            application.setAcceptedAt(null);
        }

        AdmissionApplication updatedApplication =
                admissionApplicationRepository.save(application);

        return mapToResponse(updatedApplication);
    }

    // Validate application viewing permissions
    private void validateViewAccess(
            AdmissionApplication application) {

        Long currentUserId = currentUserService.getCurrentUserId();

        Role currentRole =
                currentUserService.getCurrentUser().getRole();

        if (currentRole == Role.ADMIN) {
            return;
        }

        boolean isStudentOwner =
                currentRole == Role.STUDENT
                        && application.getStudent()
                        .getUser()
                        .getId()
                        .equals(currentUserId);

        boolean isCollegeOwner =
                currentRole == Role.COLLEGE
                        && application.getCollege()
                        .getUser()
                        .getId()
                        .equals(currentUserId);

        if (!isStudentOwner && !isCollegeOwner) {
            throw new ForbiddenException(
                    "You are not authorized to view this admission application");
        }
    }

    // Convert entity to response DTO
    private AdmissionApplicationResponse mapToResponse(
            AdmissionApplication application) {

        return new AdmissionApplicationResponse(
                application.getId(),
                application.getStudent().getId(),
                application.getStudent().getUser().getName(),
                application.getCollege().getId(),
                application.getCollege().getCollegeName(),
                application.getCourse().getId(),
                application.getCourse().getCourseName(),
                application.getStatus(),
                application.getAppliedAt(),
                application.getAcceptedAt()
        );
    }
}
