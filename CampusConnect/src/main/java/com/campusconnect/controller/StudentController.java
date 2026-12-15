package com.campusconnect.controller;

import com.campusconnect.dto.StudentProfileUpdateRequest;
import com.campusconnect.dto.StudentRegistrationRequest;
import com.campusconnect.dto.StudentRegistrationResponse;
import com.campusconnect.service.StudentProfileService;
import com.campusconnect.service.StudentRegistrationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final StudentRegistrationService studentRegistrationService;
    private final StudentProfileService studentProfileService;

    public StudentController(
            StudentRegistrationService studentRegistrationService,
            StudentProfileService studentProfileService) {

        this.studentRegistrationService = studentRegistrationService;
        this.studentProfileService = studentProfileService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public StudentRegistrationResponse registerStudent(
            @Valid @RequestBody StudentRegistrationRequest request) {

        return studentRegistrationService.registerStudent(request);
    }

    @GetMapping("/profile")
    public StudentRegistrationResponse getMyProfile() {

        return studentProfileService.getMyProfile();
    }

    @PutMapping("/profile")
    public StudentRegistrationResponse updateMyProfile(
            @Valid @RequestBody StudentProfileUpdateRequest request) {

        return studentProfileService.updateMyProfile(request);
    }
}