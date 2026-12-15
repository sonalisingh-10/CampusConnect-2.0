package com.campusconnect.service;

import com.campusconnect.dto.StudentProfileUpdateRequest;
import com.campusconnect.dto.StudentRegistrationResponse;
import com.campusconnect.entity.StudentProfile;
import com.campusconnect.entity.User;
import com.campusconnect.exception.NotFoundException;
import com.campusconnect.repository.StudentProfileRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StudentProfileService {

    private final StudentProfileRepository studentProfileRepository;
    private final CurrentUserService currentUserService;

    public StudentProfileService(
            StudentProfileRepository studentProfileRepository,
            CurrentUserService currentUserService) {

        this.studentProfileRepository = studentProfileRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public StudentRegistrationResponse getMyProfile() {

        Long userId = currentUserService.getCurrentUserId();

        StudentProfile profile =
                studentProfileRepository.findByUser_Id(userId)
                        .orElseThrow(() ->
                                new NotFoundException(
                                        "Student profile not found"
                                ));

        return mapToResponse(profile);
    }


    @Transactional
    public StudentRegistrationResponse updateMyProfile(
            StudentProfileUpdateRequest request) {

        Long userId = currentUserService.getCurrentUserId();

        StudentProfile profile =
                studentProfileRepository.findByUser_Id(userId)
                        .orElseThrow(() ->
                                new NotFoundException("Student profile not found")
                        );

        if (request.getDepartment() != null) {
            profile.setDepartment(request.getDepartment());
        }

        if (request.getSemester() != null) {
            profile.setSemester(request.getSemester());
        }

        if (request.getEducation() != null) {
            profile.setEducation(request.getEducation());
        }

        if (request.getInterests() != null) {
            profile.setInterests(request.getInterests());
        }

        if (request.getBio() != null) {
            profile.setBio(request.getBio());
        }

        StudentProfile savedProfile =
                studentProfileRepository.save(profile);

        return mapToResponse(savedProfile);
    }

    private StudentRegistrationResponse mapToResponse(
            StudentProfile profile) {

        User user = profile.getUser();

        return new StudentRegistrationResponse(
                user.getId(),
                profile.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole(),
                profile.getDepartment(),
                profile.getSemester(),
                profile.getEducation(),
                profile.getInterests(),
                profile.getBio()
        );
    }
}