package com.campusconnect.service;

import com.campusconnect.dto.CollegeRegistrationRequest;
import com.campusconnect.dto.CollegeRegistrationResponse;
import com.campusconnect.entity.CollegeProfile;
import com.campusconnect.entity.Role;
import com.campusconnect.entity.User;
import com.campusconnect.repository.CollegeProfileRepository;
import com.campusconnect.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.campusconnect.exception.ConflictException;

@Service
public class CollegeRegistrationService {

    private final UserRepository userRepository;
    private final CollegeProfileRepository collegeProfileRepository;
    private final PasswordEncoder passwordEncoder;

    public CollegeRegistrationService(
            UserRepository userRepository,
            CollegeProfileRepository collegeProfileRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.collegeProfileRepository = collegeProfileRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public CollegeRegistrationResponse registerCollege(
            CollegeRegistrationRequest request) {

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
        user.setRole(Role.COLLEGE);

        User savedUser = userRepository.save(user);

        CollegeProfile collegeProfile = new CollegeProfile();

        collegeProfile.setUser(savedUser);
        collegeProfile.setCollegeName(request.getCollegeName());
        collegeProfile.setDescription(request.getDescription());
        collegeProfile.setLocation(request.getLocation());
        collegeProfile.setWebsite(request.getWebsite());
        collegeProfile.setContact(request.getContact());

        CollegeProfile savedProfile =
                collegeProfileRepository.save(collegeProfile);

        return new CollegeRegistrationResponse(
                savedUser.getId(),
                savedProfile.getId(),
                savedUser.getName(),
                savedUser.getEmail(),
                savedUser.getPhone(),
                savedUser.getRole(),
                savedProfile.getCollegeName(),
                savedProfile.getDescription(),
                savedProfile.getLocation(),
                savedProfile.getWebsite(),
                savedProfile.getContact()
        );
    }
}