package com.madhu.teamtodo.controller;

import com.madhu.teamtodo.dto.UserResponseDTO;
import com.madhu.teamtodo.model.User;
import com.madhu.teamtodo.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/users")

@CrossOrigin(origins = "http://localhost:3000")
public class UserController {
    @PutMapping("/{userId}/assign-team/{teamId}")
public User assignUserToTeam(@PathVariable Long userId,
                             @PathVariable Long teamId) {
    return userService.assignUserToTeam(userId, teamId);
}

    @Autowired
    private UserService userService;

    // POST - Create User
    @PostMapping
    public UserResponseDTO createUser(@Valid @RequestBody User user) {
        return userService.createUser(user);
    }

    // GET - Fetch All Users
    @GetMapping
    public List<UserResponseDTO> getAllUsers() {
        return userService.getAllUsers();
    }

    // PUT - Update User
    @PutMapping("/{id}")
    public UserResponseDTO updateUser(@PathVariable Long id,
                                      @Valid @RequestBody User user) {
        return userService.updateUser(id, user);
    }

    // DELETE - Delete User
    @DeleteMapping("/{id}")
    public String deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return "User deleted successfully";
    }
}