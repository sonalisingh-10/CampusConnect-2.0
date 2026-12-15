package com.campusconnect.controller;

import com.campusconnect.dto.CourseCreateRequest;
import com.campusconnect.dto.CourseResponse;
import com.campusconnect.service.CourseService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CourseResponse createCourse(
            @RequestBody CourseCreateRequest request) {

        return courseService.createCourse(request);
    }

    @GetMapping
    public List<CourseResponse> getAllCourses() {
        return courseService.getAllCourses();
    }

    @GetMapping("/{id}")
    public CourseResponse getCourseById(@PathVariable Long id) {
        return courseService.getCourseById(id);
    }
    @GetMapping("/college/{collegeId}")
    public List<CourseResponse> getCoursesByCollege(
            @PathVariable Long collegeId) {

        return courseService.getCoursesByCollege(collegeId);
    }
}