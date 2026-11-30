package com.bank.callcenter.controller;

import com.bank.callcenter.entity.User;
import com.bank.callcenter.service.AdminUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/users")
@RequiredArgsConstructor
public class AdminUserController {

    private final AdminUserService adminUserService;

    @GetMapping
    public List<User> getAllUsers() {
        return adminUserService.getAllUsers();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public User createUser(
            @RequestBody Map<String, String> userData) {

        return adminUserService.createUser(userData);
    }

    @PutMapping("/{userId}/active")
    public User updateUserActiveStatus(
            @PathVariable Integer userId,
            @RequestParam Boolean active,
            Authentication authentication) {

        return adminUserService.updateUserActiveStatus(
                userId,
                active,
                authentication.getName()
        );
    }

    @PutMapping("/{userId}/role")
    public User updateUserRole(
            @PathVariable Integer userId,
            @RequestParam String roleName,
            Authentication authentication) {

        return adminUserService.updateUserRole(
                userId,
                roleName,
                authentication.getName()
        );
    }

    @DeleteMapping("/{userId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteUser(
            @PathVariable Integer userId,
            Authentication authentication) {

        adminUserService.deleteUser(
                userId,
                authentication.getName()
        );
    }
}