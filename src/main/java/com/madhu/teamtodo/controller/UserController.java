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
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
public class UserController {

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

    // GET - Fetch User By ID
    @GetMapping("/{id}")
    public UserResponseDTO getUserById(@PathVariable Long id) {
        return userService.getUserById(id);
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