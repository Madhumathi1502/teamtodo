package com.madhu.teamtodo.service;

import com.madhu.teamtodo.dto.TodoResponseDTO;
import com.madhu.teamtodo.model.Todo;
import com.madhu.teamtodo.model.User;
import com.madhu.teamtodo.model.Project;
import com.madhu.teamtodo.repository.TodoRepository;
import com.madhu.teamtodo.repository.UserRepository;
import com.madhu.teamtodo.repository.ProjectRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TodoService {

    @Autowired
    private TodoRepository todoRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProjectRepository projectRepository;

    // Create Todo in Project
    public TodoResponseDTO createTodo(Long projectId, Long createdById, Long assignedToId, Todo todo) {

        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));
        
        User creator = userRepository.findById(createdById)
                .orElseThrow(() -> new RuntimeException("User not found"));

        todo.setProject(project);
        todo.setCreatedBy(creator);
        
        if (assignedToId != null) {
            User assignee = userRepository.findById(assignedToId).orElse(null);
            todo.setAssignedTo(assignee);
        }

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
    public TodoResponseDTO markCompleted(Long todoId) {

        Todo todo = todoRepository.findById(todoId)
                .orElseThrow(() -> new RuntimeException("Todo not found"));

        todo.setCompleted(true);
        Todo saved = todoRepository.save(todo);

        return mapToDTO(saved);
    }

    // Update Kanban Status
    public TodoResponseDTO updateStatus(Long todoId, String status) {

        Todo todo = todoRepository.findById(todoId)
                .orElseThrow(() -> new RuntimeException("Todo not found"));

        todo.setStatus(status);
        Todo saved = todoRepository.save(todo);

        return mapToDTO(saved);
    }

    // Convert Entity → DTO
    private TodoResponseDTO mapToDTO(Todo todo) {
        String assigneeName = todo.getAssignedTo() != null ? todo.getAssignedTo().getName() : null;
        if (assigneeName == null && todo.getAssignedTo() != null) {
            assigneeName = todo.getAssignedTo().getUsername();
        }

        return new TodoResponseDTO(
                todo.getId(),
                todo.getTitle(),
                todo.getDescription(),
                todo.isCompleted(),
                todo.getStatus(),
                todo.getCategory(),
                todo.getTags(),
                todo.getProject() != null ? todo.getProject().getId() : null,
                todo.getAssignedTo() != null ? todo.getAssignedTo().getId() : null,
                assigneeName
        );
    }
}