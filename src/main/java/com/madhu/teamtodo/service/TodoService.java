package com.madhu.teamtodo.service;

import com.madhu.teamtodo.dto.TodoResponseDTO;
import com.madhu.teamtodo.model.Todo;
import com.madhu.teamtodo.model.User;
import com.madhu.teamtodo.model.Project;
import com.madhu.teamtodo.model.ProjectMember;
import com.madhu.teamtodo.repository.TodoRepository;
import com.madhu.teamtodo.repository.UserRepository;
import com.madhu.teamtodo.repository.ProjectMemberRepository;
import com.madhu.teamtodo.repository.ProjectRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TodoService {

    @Autowired
    private TodoRepository todoRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private ProjectMemberRepository projectMemberRepository;

    // Create Todo in Project
    @Transactional
    public TodoResponseDTO createTodo(Long projectId, Long createdById, Long assignedToId, Todo todo) {
        if (createdById == null) {
            throw new RuntimeException("createdById is required");
        }

        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        User creator = userRepository.findById(createdById)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (todo.getStatus() == null || todo.getStatus().isBlank()) {
            todo.setStatus("BACKLOG");
        }
        todo.setProject(project);
        todo.setCreatedBy(creator);

        if (assignedToId != null) {
            User assignee = userRepository.findById(assignedToId).orElse(null);
            todo.setAssignedTo(assignee);
        }

        Todo saved = todoRepository.save(todo);

        return mapToDTO(saved);
    }

    // Create Todo for User directly (fetches or creates personal workspace project)
    @Transactional
    public TodoResponseDTO createTodoForUser(Long userId, Todo todo) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        todo.setCreatedBy(user);

        if (todo.getStatus() == null || todo.getStatus().isBlank()) {
            todo.setStatus("BACKLOG");
        }

        // Find user's project membership or create a workspace with membership
        Project project = projectMemberRepository.findByUserId(userId)
                .stream()
                .map(ProjectMember::getProject)
                .findFirst()
                .orElseGet(() -> {
                    Project p = new Project();
                    p.setName(user.getName() != null ? user.getName() + "'s Workspace" : "Personal Workspace");
                    p.setDescription("Auto-created workspace");
                    p = projectRepository.save(p);

                    ProjectMember member = new ProjectMember();
                    member.setUser(user);
                    member.setProject(p);
                    member.setRole("OWNER");
                    projectMemberRepository.save(member);
                    return p;
                });

        todo.setProject(project);
        Todo saved = todoRepository.save(todo);
        return mapToDTO(saved);
    }

    // Get Todos by Project
    public List<TodoResponseDTO> getTodosByProject(Long projectId) {
        return todoRepository.findByProjectId(projectId)
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    // Get Todos by User
    public List<TodoResponseDTO> getTodosByUser(Long userId) {
        List<Todo> todos = todoRepository.findByCreatedByIdOrAssignedToId(userId, userId);
        if (todos.isEmpty()) {
            // Also check project memberships
            List<Long> projectIds = projectMemberRepository.findByUserId(userId)
                    .stream()
                    .map(pm -> pm.getProject().getId())
                    .toList();
            if (!projectIds.isEmpty()) {
                todos = projectIds.stream()
                        .flatMap(pid -> todoRepository.findByProjectId(pid).stream())
                        .distinct()
                        .toList();
            }
        }
        return todos.stream().map(this::mapToDTO).toList();
    }

    // Search Todos by broad query in Project
    public List<TodoResponseDTO> searchTodos(Long projectId, String query) {
        if (query == null || query.trim().isEmpty()) {
            return getTodosByProject(projectId);
        }
        return todoRepository.searchByBroadQueryInProject(projectId, query)
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    // Mark Todo Completed
    @Transactional
    public TodoResponseDTO markCompleted(Long todoId) {
        Todo todo = todoRepository.findById(todoId)
                .orElseThrow(() -> new RuntimeException("Todo not found"));

        todo.setCompleted(true);
        todo.setStatus("DONE");
        Todo saved = todoRepository.save(todo);

        return mapToDTO(saved);
    }

    // Update Kanban Status
    @Transactional
    public TodoResponseDTO updateStatus(Long todoId, String status) {
        if (status == null || status.isBlank()) {
            throw new RuntimeException("status is required");
        }

        Todo todo = todoRepository.findById(todoId)
                .orElseThrow(() -> new RuntimeException("Todo not found"));

        String normalized = status.trim().toUpperCase();
        todo.setStatus(normalized);
        todo.setCompleted("DONE".equals(normalized));
        Todo saved = todoRepository.save(todo);

        return mapToDTO(saved);
    }

    // Update full Todo details (Edit task)
    @Transactional
    public TodoResponseDTO updateTodo(Long todoId, Todo updatedDetails) {
        Todo todo = todoRepository.findById(todoId)
                .orElseThrow(() -> new RuntimeException("Todo not found"));

        if (updatedDetails.getTitle() != null) todo.setTitle(updatedDetails.getTitle());
        if (updatedDetails.getDescription() != null) todo.setDescription(updatedDetails.getDescription());
        if (updatedDetails.getStatus() != null) {
            todo.setStatus(updatedDetails.getStatus());
            todo.setCompleted("DONE".equalsIgnoreCase(updatedDetails.getStatus()));
        }
        if (updatedDetails.getCategory() != null) todo.setCategory(updatedDetails.getCategory());
        if (updatedDetails.getTags() != null) todo.setTags(updatedDetails.getTags());
        // Only sync completed when status was not provided (avoid boolean default false wiping state)
        if (updatedDetails.getStatus() == null) {
            // Jackson always sends completed for boolean; keep existing unless explicitly DONE/not
            // Prefer leaving completed as-is for partial updates without status
        }

        if (updatedDetails.getAssignedTo() != null && updatedDetails.getAssignedTo().getId() != null) {
            userRepository.findById(updatedDetails.getAssignedTo().getId())
                    .ifPresent(todo::setAssignedTo);
        }

        Todo saved = todoRepository.save(todo);
        return mapToDTO(saved);
    }

    // Delete Todo
    @Transactional
    public void deleteTodo(Long todoId) {
        if (!todoRepository.existsById(todoId)) {
            throw new RuntimeException("Todo not found");
        }
        todoRepository.deleteById(todoId);
    }

    // Convert Entity → DTO
    public TodoResponseDTO mapToDTO(Todo todo) {
        String assigneeName = todo.getAssignedTo() != null ? todo.getAssignedTo().getName() : null;
        if (assigneeName == null && todo.getAssignedTo() != null) {
            assigneeName = todo.getAssignedTo().getUsername();
        }

        return new TodoResponseDTO(
                todo.getId(),
                todo.getTitle(),
                todo.getDescription(),
                todo.isCompleted(),
                todo.getStatus() != null ? todo.getStatus() : "BACKLOG",
                todo.getCategory(),
                todo.getTags(),
                todo.getProject() != null ? todo.getProject().getId() : null,
                todo.getAssignedTo() != null ? todo.getAssignedTo().getId() : null,
                assigneeName
        );
    }
}
