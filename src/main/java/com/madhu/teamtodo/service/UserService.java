package com.madhu.teamtodo.service;

import com.madhu.teamtodo.model.User;
import com.madhu.teamtodo.model.Project;
import com.madhu.teamtodo.model.ProjectMember;
import com.madhu.teamtodo.repository.ProjectRepository;
import com.madhu.teamtodo.repository.ProjectMemberRepository;
import com.madhu.teamtodo.repository.UserRepository;
import com.madhu.teamtodo.dto.UserResponseDTO;
import com.madhu.teamtodo.exception.EmailAlreadyExistsException;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private ProjectMemberRepository projectMemberRepository;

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

        Project project = new Project();
        project.setName(savedUser.getName() != null ? savedUser.getName() + "'s Workspace" : "Personal Workspace");
        project.setDescription("Personal workspace for " + savedUser.getName());
        project = projectRepository.save(project);

        ProjectMember member = new ProjectMember();
        member.setUser(savedUser);
        member.setProject(project);
        member.setRole("OWNER");
        projectMemberRepository.save(member);

        return new UserResponseDTO(
                savedUser.getId(),
                savedUser.getName(),
                savedUser.getEmail(),
                savedUser.getUsername(),
                savedUser.getBio(),
                savedUser.getTimezone(),
                savedUser.getRole()
        );
    }

    public boolean checkLogin(String email, String password) {
        User user = userRepository.findByEmail(email);
        if (user == null) return false;

        // compare hashed password
        return passwordEncoder.matches(password, user.getPassword());
    }

    // Get All Users
    public List<UserResponseDTO> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    // Get User By ID
    public UserResponseDTO getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return mapToDTO(user);
    }

    // Update User
    public UserResponseDTO updateUser(Long id, User updatedUser) {
        User existingUser = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (updatedUser.getName() != null) {
            existingUser.setName(updatedUser.getName());
        }
        if (updatedUser.getEmail() != null) {
            existingUser.setEmail(updatedUser.getEmail());
        }
        if (updatedUser.getPassword() != null && !updatedUser.getPassword().isEmpty()) {
            existingUser.setPassword(passwordEncoder.encode(updatedUser.getPassword()));
        }

        if (updatedUser.getUsername() != null) existingUser.setUsername(updatedUser.getUsername());
        if (updatedUser.getBio() != null) existingUser.setBio(updatedUser.getBio());
        if (updatedUser.getTimezone() != null) existingUser.setTimezone(updatedUser.getTimezone());
        if (updatedUser.getRole() != null) existingUser.setRole(updatedUser.getRole());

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
                user.getEmail(),
                user.getUsername(),
                user.getBio(),
                user.getTimezone(),
                user.getRole()
        );
    }
}