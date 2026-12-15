package com.campusconnect.service;

import com.campusconnect.dto.StudentRegistrationRequest;
import com.campusconnect.dto.StudentRegistrationResponse;
import com.campusconnect.entity.Role;
import com.campusconnect.entity.StudentProfile;
import com.campusconnect.entity.User;
import com.campusconnect.exception.ConflictException;
import com.campusconnect.repository.StudentProfileRepository;
import com.campusconnect.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StudentRegistrationService {

    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final PasswordEncoder passwordEncoder;

    public StudentRegistrationService(
            UserRepository userRepository,
            StudentProfileRepository studentProfileRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public StudentRegistrationResponse registerStudent(
            StudentRegistrationRequest request) {

        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new ConflictException("Email already registered");
        }

        User user = new User();

        user.setName(request.getName());
        user.setEmail(request.getEmail());

        user.setPassword(
                passwordEncoder.encode(request.getPassword())
        );

        user.setPhone(request.getPhone());
        user.setRole(Role.STUDENT);

        User savedUser = userRepository.save(user);

        StudentProfile studentProfile = new StudentProfile();

        studentProfile.setUser(savedUser);
        studentProfile.setDepartment(request.getDepartment());
        studentProfile.setSemester(request.getSemester());
        studentProfile.setEducation(request.getEducation());
        studentProfile.setInterests(request.getInterests());
        studentProfile.setBio(request.getBio());

        StudentProfile savedProfile =
                studentProfileRepository.save(studentProfile);

        return new StudentRegistrationResponse(
                savedUser.getId(),
                savedProfile.getId(),
                savedUser.getName(),
                savedUser.getEmail(),
                savedUser.getPhone(),
                savedUser.getRole(),
                savedProfile.getDepartment(),
                savedProfile.getSemester(),
                savedProfile.getEducation(),
                savedProfile.getInterests(),
                savedProfile.getBio()
        );
    }
}