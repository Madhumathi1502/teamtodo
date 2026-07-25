package com.madhu.teamtodo.controller;

import com.madhu.teamtodo.config.JwtUtils;
import com.madhu.teamtodo.dto.UserResponseDTO;
import com.madhu.teamtodo.model.User;
import com.madhu.teamtodo.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/users")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
public class AuthController {

    @Autowired
    private UserService userService;

    @Autowired
    private JwtUtils jwtUtils;

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, String> payload) {

        String email = payload.get("email");
        String password = payload.get("password");

        boolean success = userService.checkLogin(email, password);

        if (success) {
            User user = userService.getByEmail(email);
            String token = jwtUtils.generateToken(user.getEmail(), user.getId());

            return Map.of(
                "status", "success",
                "token", token,
                "userId", user.getId(),
                "name", user.getName(),
                "email", user.getEmail()
            );
        }

        return Map.of(
                "status", "error",
                "message", "Invalid login"
        );
    }

    @PostMapping("/register")
    public Map<String, Object> register(@Valid @RequestBody User user) {
        UserResponseDTO createdUser = userService.createUser(user);
        String token = jwtUtils.generateToken(createdUser.getEmail(), createdUser.getId());

        return Map.of(
            "status", "success",
            "token", token,
            "userId", createdUser.getId(),
            "name", createdUser.getName(),
            "email", createdUser.getEmail(),
            "user", createdUser
        );
    }
}