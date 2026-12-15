package com.campusconnect.service;

import com.campusconnect.dto.RecruiterRegistrationRequest;
import com.campusconnect.dto.RecruiterRegistrationResponse;
import com.campusconnect.entity.RecruiterProfile;
import com.campusconnect.entity.Role;
import com.campusconnect.entity.User;
import com.campusconnect.repository.RecruiterProfileRepository;
import com.campusconnect.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.campusconnect.exception.ConflictException;

@Service
public class RecruiterRegistrationService {

    private final UserRepository userRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final PasswordEncoder passwordEncoder;

    public RecruiterRegistrationService(
            UserRepository userRepository,
            RecruiterProfileRepository recruiterProfileRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.recruiterProfileRepository = recruiterProfileRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public RecruiterRegistrationResponse registerRecruiter(
            RecruiterRegistrationRequest request) {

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
        user.setRole(Role.RECRUITER);

        User savedUser = userRepository.save(user);

        RecruiterProfile recruiterProfile = new RecruiterProfile();

        recruiterProfile.setUser(savedUser);
        recruiterProfile.setCompanyName(request.getCompanyName());
        recruiterProfile.setDescription(request.getDescription());
        recruiterProfile.setLocation(request.getLocation());
        recruiterProfile.setWebsite(request.getWebsite());
        recruiterProfile.setIndustry(request.getIndustry());

        RecruiterProfile savedProfile =
                recruiterProfileRepository.save(recruiterProfile);

        return new RecruiterRegistrationResponse(
                savedUser.getId(),
                savedProfile.getId(),
                savedUser.getName(),
                savedUser.getEmail(),
                savedUser.getPhone(),
                savedUser.getRole(),
                savedProfile.getCompanyName(),
                savedProfile.getDescription(),
                savedProfile.getLocation(),
                savedProfile.getWebsite(),
                savedProfile.getIndustry()
        );
    }
}