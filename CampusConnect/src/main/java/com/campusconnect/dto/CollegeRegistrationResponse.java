package com.campusconnect.dto;

import com.campusconnect.entity.Role;

public class CollegeRegistrationResponse {

    private Long userId;
    private Long collegeProfileId;

    private String name;
    private String email;
    private String phone;
    private Role role;

    private String collegeName;
    private String description;
    private String location;
    private String website;
    private String contact;

    public CollegeRegistrationResponse() {
    }

    public CollegeRegistrationResponse(
            Long userId,
            Long collegeProfileId,
            String name,
            String email,
            String phone,
            Role role,
            String collegeName,
            String description,
            String location,
            String website,
            String contact) {

        this.userId = userId;
        this.collegeProfileId = collegeProfileId;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.role = role;
        this.collegeName = collegeName;
        this.description = description;
        this.location = location;
        this.website = website;
        this.contact = contact;
    }

    public Long getUserId() {
        return userId;
    }

    public Long getCollegeProfileId() {
        return collegeProfileId;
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

    public String getCollegeName() {
        return collegeName;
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

    public String getContact() {
        return contact;
    }
}