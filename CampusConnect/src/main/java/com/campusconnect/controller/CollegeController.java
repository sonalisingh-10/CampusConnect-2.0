package com.campusconnect.controller;

import com.campusconnect.dto.CollegeRegistrationRequest;
import com.campusconnect.dto.CollegeRegistrationResponse;
import com.campusconnect.dto.CollegeResponse;
import com.campusconnect.service.CollegeProfileService;
import com.campusconnect.service.CollegeRegistrationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/colleges")
public class CollegeController {

    private final CollegeRegistrationService collegeRegistrationService;
    private final CollegeProfileService collegeProfileService;

    public CollegeController(
            CollegeRegistrationService collegeRegistrationService,
            CollegeProfileService collegeProfileService) {

        this.collegeRegistrationService = collegeRegistrationService;
        this.collegeProfileService = collegeProfileService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public CollegeRegistrationResponse registerCollege(
            @Valid @RequestBody CollegeRegistrationRequest request) {

        return collegeRegistrationService.registerCollege(request);
    }

    @GetMapping
    public List<CollegeResponse> getAllColleges() {

        return collegeProfileService.getAllColleges();
    }
    @GetMapping("/{id}")
    public CollegeResponse getCollegeById(@PathVariable Long id) {

        return collegeProfileService.getCollegeById(id);
    }

    @GetMapping("/search")
    public List<CollegeResponse> searchColleges(
            @RequestParam(required = false) String query) {

        return collegeProfileService.searchColleges(query);
    }
}