package com.campusconnect.dto;

import com.campusconnect.entity.Role;

public class RecruiterRegistrationResponse {

    private Long userId;
    private Long recruiterProfileId;

    private String name;
    private String email;
    private String phone;
    private Role role;

    private String companyName;
    private String description;
    private String location;
    private String website;
    private String industry;

    public RecruiterRegistrationResponse() {
    }

    public RecruiterRegistrationResponse(
            Long userId,
            Long recruiterProfileId,
            String name,
            String email,
            String phone,
            Role role,
            String companyName,
            String description,
            String location,
            String website,
            String industry) {

        this.userId = userId;
        this.recruiterProfileId = recruiterProfileId;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.role = role;
        this.companyName = companyName;
        this.description = description;
        this.location = location;
        this.website = website;
        this.industry = industry;
    }

    public Long getUserId() {
        return userId;
    }

    public Long getRecruiterProfileId() {
        return recruiterProfileId;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getPhone() {
        return phone;
    }

    public Role getRole() {
        return role;
    }

    public String getCompanyName() {
        return companyName;
    }

    public String getDescription() {
        return description;
    }

    public String getLocation() {
        return location;
    }

    public String getWebsite() {
        return website;
    }

    public String getIndustry() {
        return industry;
    }
}