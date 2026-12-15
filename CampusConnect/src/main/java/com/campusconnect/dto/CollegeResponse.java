package com.campusconnect.dto;

public class CollegeResponse {

    private Long id;
    private String collegeName;
    private String description;
    private String location;
    private String website;
    private String contact;

    public CollegeResponse() {
    }

    public CollegeResponse(
            Long id,
            String collegeName,
            String description,
            String location,
            String website,
            String contact) {

        this.id = id;
        this.collegeName = collegeName;
        this.description = description;
        this.location = location;
        this.website = website;
        this.contact = contact;
    }

    public Long getId() {
        return id;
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