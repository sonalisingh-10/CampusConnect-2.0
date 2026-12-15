package com.campusconnect.service;

import com.campusconnect.dto.CollegeResponse;
import com.campusconnect.entity.CollegeProfile;
import com.campusconnect.repository.CollegeProfileRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CollegeProfileService {

    private final CollegeProfileRepository collegeProfileRepository;

    public CollegeProfileService(CollegeProfileRepository collegeProfileRepository) {
        this.collegeProfileRepository = collegeProfileRepository;
    }

    public CollegeProfile createProfile(CollegeProfile collegeProfile) {
        return collegeProfileRepository.save(collegeProfile);
    }

    public CollegeProfile getProfileById(Long id) {
        return collegeProfileRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("College profile not found"));
    }

    public CollegeResponse getCollegeById(Long id) {

        CollegeProfile college = collegeProfileRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("College not found"));

        return new CollegeResponse(
                college.getId(),
                college.getCollegeName(),
                college.getDescription(),
                college.getLocation(),
                college.getWebsite(),
                college.getContact()
        );
    }
    public List<CollegeResponse> searchColleges(String query) {

        List<CollegeProfile> colleges;

        if (query == null || query.trim().isEmpty()) {
            colleges = collegeProfileRepository.findAll();
        } else {
            colleges = collegeProfileRepository
                    .searchByNameOrLocation(query);
        }

        return colleges.stream()
                .map(college -> new CollegeResponse(
                        college.getId(),
                        college.getCollegeName(),
                        college.getDescription(),
                        college.getLocation(),
                        college.getWebsite(),
                        college.getContact()
                ))
                .toList();
    }

    public CollegeProfile updateProfile(CollegeProfile collegeProfile) {
        return collegeProfileRepository.save(collegeProfile);
    }

    public List<CollegeResponse> getAllColleges() {

        return collegeProfileRepository.findAll()
                .stream()
                .map(college -> new CollegeResponse(
                        college.getId(),
                        college.getCollegeName(),
                        college.getDescription(),
                        college.getLocation(),
                        college.getWebsite(),
                        college.getContact()
                ))
                .toList();
    }
}