package com.madhu.teamtodo.controller;

import com.madhu.teamtodo.model.Project;
import com.madhu.teamtodo.model.ProjectMember;
import com.madhu.teamtodo.model.User;
import com.madhu.teamtodo.dto.UserResponseDTO;
import com.madhu.teamtodo.repository.ProjectRepository;
import com.madhu.teamtodo.repository.ProjectMemberRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/projects")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
public class ProjectController {

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private ProjectMemberRepository projectMemberRepository;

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

}
