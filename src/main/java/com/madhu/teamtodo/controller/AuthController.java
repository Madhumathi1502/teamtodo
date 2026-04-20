package com.madhu.teamtodo.controller;

import com.madhu.teamtodo.model.User;
import com.madhu.teamtodo.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/users")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
public class AuthController {

    @Autowired
    private UserService userService;

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, String> payload) {

        String email = payload.get("email");
        String password = payload.get("password");

        boolean success = userService.checkLogin(email, password);

        if(success){
            User user = userService.getByEmail(email);

            return Map.of(
                "status", "success",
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
}