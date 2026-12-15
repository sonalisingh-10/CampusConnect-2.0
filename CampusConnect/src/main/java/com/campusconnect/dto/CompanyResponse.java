
package com.campusconnect.dto;

public class CompanyResponse {

    private Long id;
    private String companyName;
    private String description;
    private String location;
    private String website;
    private String industry;

    public CompanyResponse() {
    }

    public CompanyResponse(
            Long id,
            String companyName,
            String description,
            String location,
            String website,
            String industry) {

        this.id = id;
        this.companyName = companyName;
        this.description = description;
        this.location = location;
        this.website = website;
        this.industry = industry;
    }

    public Long getId() {
        return id;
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
