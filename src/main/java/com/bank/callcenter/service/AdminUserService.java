package com.bank.callcenter.service;

import com.bank.callcenter.entity.User;

import java.util.List;
import java.util.Map;

public interface AdminUserService {

    List<User> getAllUsers();

    User createUser(Map<String, String> userData);

    User updateUserActiveStatus(
            Integer userId,
            Boolean active,
            String currentUsername
    );

    User updateUserRole(
            Integer userId,
            String roleName,
            String currentUsername
    );

    void deleteUser(
            Integer userId,
            String currentUsername
    );
}