package com.campusconnect.controller;

import com.campusconnect.dto.AiChatRequest;
import com.campusconnect.dto.AiChatResponse;
import com.campusconnect.entity.CollegeProfile;
import com.campusconnect.entity.RecruiterProfile;
import com.campusconnect.entity.User;
import com.campusconnect.repository.CollegeProfileRepository;
import com.campusconnect.repository.RecruiterProfileRepository;
import com.campusconnect.repository.UserRepository;
import com.campusconnect.service.AiChatService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class AiChatController {

    private final AiChatService aiChatService;

    private final CollegeProfileRepository
            collegeProfileRepository;

    private final RecruiterProfileRepository
            recruiterProfileRepository;

    private final UserRepository userRepository;

    public AiChatController(
            AiChatService aiChatService,
            CollegeProfileRepository collegeProfileRepository,
            RecruiterProfileRepository recruiterProfileRepository,
            UserRepository userRepository) {

        this.aiChatService =
                aiChatService;

        this.collegeProfileRepository =
                collegeProfileRepository;

        this.recruiterProfileRepository =
                recruiterProfileRepository;

        this.userRepository =
                userRepository;
    }

    @PostMapping("/chat")
    public AiChatResponse chat(
            @RequestBody AiChatRequest request,
            Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {

            throw new IllegalArgumentException(
                    "Authenticated user is required"
            );
        }

        String userEmail =
                authentication.getName();

        String role =
                resolveRole(authentication);

        Long ownerId =
                resolveOwnerId(
                        userEmail,
                        role
                );

        return aiChatService.chat(
                request.getConversationId(),
                request.getMessage(),
                userEmail,
                role,
                ownerId
        );
    }

    // ---------------------------------------------------------
    // Resolve role
    // ---------------------------------------------------------

    private String resolveRole(
            Authentication authentication) {

        boolean isAdmin =
                authentication.getAuthorities()
                        .stream()
                        .anyMatch(authority ->
                                authority.getAuthority()
                                        .equals("ROLE_ADMIN"));

        if (isAdmin) {
            return "ADMIN";
        }

        boolean isCollege =
                authentication.getAuthorities()
                        .stream()
                        .anyMatch(authority ->
                                authority.getAuthority()
                                        .equals("ROLE_COLLEGE"));

        if (isCollege) {
            return "COLLEGE";
        }

        boolean isStudent =
                authentication.getAuthorities()
                        .stream()
                        .anyMatch(authority ->
                                authority.getAuthority()
                                        .equals("ROLE_STUDENT"));

        if (isStudent) {
            return "STUDENT";
        }

        boolean isRecruiter =
                authentication.getAuthorities()
                        .stream()
                        .anyMatch(authority ->
                                authority.getAuthority()
                                        .equals("ROLE_RECRUITER"));

        if (isRecruiter) {
            return "RECRUITER";
        }

        throw new IllegalArgumentException(
                "Unsupported user role"
        );
    }

    // ---------------------------------------------------------
    // Resolve owner ID
    // ---------------------------------------------------------

    private Long resolveOwnerId(
            String email,
            String role) {

        // -----------------------------------------------------
        // COLLEGE
        // -----------------------------------------------------

        if ("COLLEGE".equals(role)) {

            CollegeProfile collegeProfile =
                    collegeProfileRepository
                            .findByUser_Email(email)
                            .orElseThrow(() ->
                                    new IllegalArgumentException(
                                            "College profile not found"
                                    )
                            );

            return collegeProfile.getId();
        }

        // -----------------------------------------------------
        // RECRUITER
        // -----------------------------------------------------

        if ("RECRUITER".equals(role)) {

            RecruiterProfile recruiterProfile =
                    recruiterProfileRepository
                            .findByUser_Email(email)
                            .orElseThrow(() ->
                                    new IllegalArgumentException(
                                            "Recruiter profile not found"
                                    )
                            );

            return recruiterProfile.getId();
        }

        // -----------------------------------------------------
        // ADMIN
        // -----------------------------------------------------

        if ("ADMIN".equals(role)) {

            User user =
                    userRepository
                            .findByEmail(email)
                            .orElseThrow(() ->
                                    new IllegalArgumentException(
                                            "User not found"
                                    )
                            );

            return user.getId();
        }

        // -----------------------------------------------------
        // STUDENT
        // -----------------------------------------------------

        return null;
    }
}