package com.campusconnect.controller;

import com.campusconnect.dto.UserCreateRequest;
import com.campusconnect.dto.UserResponse;
import com.campusconnect.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse createUser(
            @RequestBody UserCreateRequest request) {

        return userService.createUser(request);
    }

    @GetMapping
    public java.util.List<UserResponse> getAllUsers() {
        return userService.getAllUsers();
    }
}