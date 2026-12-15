package com.campusconnect.dto;

import com.campusconnect.entity.Role;

public class StudentRegistrationResponse {

    private Long userId;
    private Long studentProfileId;

    private String name;
    private String email;
    private String phone;
    private Role role;

    private String department;
    private Integer semester;
    private String education;
    private String interests;
    private String bio;

    public StudentRegistrationResponse() {
    }

    public StudentRegistrationResponse(
            Long userId,
            Long studentProfileId,
            String name,
            String email,
            String phone,
            Role role,
            String department,
            Integer semester,
            String education,
            String interests,
            String bio) {

        this.userId = userId;
        this.studentProfileId = studentProfileId;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.role = role;
        this.department = department;
        this.semester = semester;
        this.education = education;
        this.interests = interests;
        this.bio = bio;
    }

    public Long getUserId() {
        return userId;
    }

    public Long getStudentProfileId() {
        return studentProfileId;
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

    public String getDepartment() {
        return department;
    }

    public Integer getSemester() {
        return semester;
    }

    public String getEducation() {
        return education;
    }

    public String getInterests() {
        return interests;
    }

    public String getBio() {
        return bio;
    }
}