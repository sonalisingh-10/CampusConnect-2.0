
package com.campusconnect.service;

import com.campusconnect.dto.CompanyResponse;
import com.campusconnect.entity.RecruiterProfile;
import com.campusconnect.repository.RecruiterProfileRepository;
import com.campusconnect.exception.NotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RecruiterProfileService {

    private final RecruiterProfileRepository recruiterProfileRepository;

    public RecruiterProfileService(
            RecruiterProfileRepository recruiterProfileRepository) {

        this.recruiterProfileRepository = recruiterProfileRepository;
    }

    public RecruiterProfile createProfile(RecruiterProfile recruiterProfile) {
        return recruiterProfileRepository.save(recruiterProfile);
    }

    public RecruiterProfile getProfileById(Long id) {
        return recruiterProfileRepository.findById(id)
                .orElseThrow(() ->
                        new NotFoundException("Recruiter profile not found"));
    }

    public RecruiterProfile updateProfile(RecruiterProfile recruiterProfile) {
        return recruiterProfileRepository.save(recruiterProfile);
    }

    // Get all companies
    public List<CompanyResponse> getAllCompanies() {
        return recruiterProfileRepository.findAll()
                .stream()
                .map(this::mapToCompanyResponse)
                .toList();
    }

    // Get company by ID
    public CompanyResponse getCompanyById(Long id) {
        RecruiterProfile company = recruiterProfileRepository.findById(id)
                .orElseThrow(() ->
                        new NotFoundException("Company not found"));

        return mapToCompanyResponse(company);
    }

    // Search companies
    public List<CompanyResponse> searchCompanies(String query) {

        List<RecruiterProfile> companies;

        if (query == null || query.trim().isEmpty()) {
            companies = recruiterProfileRepository.findAll();
        } else {
            companies = recruiterProfileRepository.searchCompanies(query.trim());
        }

        return companies.stream()
                .map(this::mapToCompanyResponse)
                .toList();
    }

    // Convert entity into public DTO
    private CompanyResponse mapToCompanyResponse(
            RecruiterProfile company) {

        return new CompanyResponse(
                company.getId(),
                company.getCompanyName(),
                company.getDescription(),
                company.getLocation(),
                company.getWebsite(),
                company.getIndustry()
        );
    }
}
