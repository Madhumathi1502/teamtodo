package com.madhu.teamtodo.controller;

import com.madhu.teamtodo.model.Project;
import com.madhu.teamtodo.model.ProjectMember;
import com.madhu.teamtodo.model.User;
import com.madhu.teamtodo.dto.UserResponseDTO;
import com.madhu.teamtodo.repository.ProjectRepository;
import com.madhu.teamtodo.repository.ProjectMemberRepository;
import com.madhu.teamtodo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/projects")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
public class ProjectController {

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private ProjectMemberRepository projectMemberRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/{projectId}")
    public Project getProjectById(@PathVariable Long projectId) {
        return projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));
    }

    @GetMapping("/{projectId}/members")
    public List<UserResponseDTO> getProjectMembers(@PathVariable Long projectId) {
        return projectMemberRepository.findByProjectId(projectId).stream()
                .map(ProjectMember::getUser)
                .map(user -> new UserResponseDTO(
                        user.getId(),
                        user.getName(),
                        user.getEmail(),
                        user.getUsername(),
                        user.getBio(),
                        user.getTimezone(),
                        user.getRole()
                ))
                .collect(Collectors.toList());
    }

    @GetMapping("/user/{userId}")
    public List<Project> getUserProjects(@PathVariable Long userId) {
        return projectMemberRepository.findByUserId(userId).stream()
                .map(ProjectMember::getProject)
                .collect(Collectors.toList());
    }

    @PostMapping("/user/{userId}")
    public Project createProject(@PathVariable Long userId, @RequestBody Map<String, String> payload) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        String name = payload.getOrDefault("name", "New Project");
        String description = payload.getOrDefault("description", "");

        Project project = new Project();
        project.setName(name);
        project.setDescription(description);
        project = projectRepository.save(project);

        ProjectMember member = new ProjectMember();
        member.setUser(user);
        member.setProject(project);
        member.setRole("OWNER");
        projectMemberRepository.save(member);

        return project;
    }

    @PostMapping("/{projectId}/members")
    public ProjectMember addMember(@PathVariable Long projectId, @RequestBody Map<String, String> payload) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        String email = payload.get("email");
        User user = userRepository.findByEmail(email);
        if (user == null) {
            throw new RuntimeException("User not found with email: " + email);
        }

        if (projectMemberRepository.existsByProjectIdAndUserId(projectId, user.getId())) {
            throw new RuntimeException("User is already a member of this project");
        }

        ProjectMember member = new ProjectMember();
        member.setUser(user);
        member.setProject(project);
        member.setRole(payload.getOrDefault("role", "MEMBER"));

        return projectMemberRepository.save(member);
    }
}

