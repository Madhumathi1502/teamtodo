package com.madhu.teamtodo.service;

import com.madhu.teamtodo.model.User;
import com.madhu.teamtodo.repository.TeamRepository;
import com.madhu.teamtodo.repository.UserRepository;
import com.madhu.teamtodo.dto.UserResponseDTO;
import com.madhu.teamtodo.exception.EmailAlreadyExistsException;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.madhu.teamtodo.model.Team;
import org.springframework.security.crypto.bcrypt.BCrypt;
import java.util.List;

@Service
public class UserService {
   @Autowired
private TeamRepository teamRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    // Create User
   public UserResponseDTO createUser(User user) {

    if (userRepository.existsByEmail(user.getEmail())) {
    throw new EmailAlreadyExistsException("Email already exists");
}

    user.setPassword(passwordEncoder.encode(user.getPassword()));
    User savedUser = userRepository.save(user);

    return new UserResponseDTO(
            savedUser.getId(),
            savedUser.getName(),
            savedUser.getEmail()
    );
}


public boolean checkLogin(String email, String password) {
    User user = userRepository.findByEmail(email);
    if (user == null) return false;

    // compare hashed password
    return BCrypt.checkpw(password, user.getPassword());
}
    // Get All Users
    public List<UserResponseDTO> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    // Update User
    public UserResponseDTO updateUser(Long id, User updatedUser) {
        User existingUser = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        existingUser.setName(updatedUser.getName());
        existingUser.setEmail(updatedUser.getEmail());
        existingUser.setPassword(passwordEncoder.encode(updatedUser.getPassword()));

        User savedUser = userRepository.save(existingUser);

        return mapToDTO(savedUser);
    }

    // Delete User
    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }
    public User getByEmail(String email) {
    return userRepository.findByEmail(email);
}

    // Helper method to convert Entity → DTO
    private UserResponseDTO mapToDTO(User user) {
        return new UserResponseDTO(
                user.getId(),
                user.getName(),
                user.getEmail()
        );
    }
    public User assignUserToTeam(Long userId, Long teamId) {

    User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));

    Team team = teamRepository.findById(teamId)
            .orElseThrow(() -> new RuntimeException("Team not found"));

    user.setTeam(team);

    return userRepository.save(user);
}
}