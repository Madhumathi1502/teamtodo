package com.madhu.teamtodo.controller;

import com.madhu.teamtodo.dto.TodoResponseDTO;
import com.madhu.teamtodo.model.Todo;
import com.madhu.teamtodo.service.TodoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/todos")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
public class TodoController {

    @Autowired
    private TodoService todoService;

    @PostMapping("/project/{projectId}")
    public TodoResponseDTO createTodo(@PathVariable Long projectId,
                                      @RequestParam(required = false) Long createdById,
                                      @RequestParam(required = false) Long assignedToId,
                                      @RequestBody Todo todo) {
        return todoService.createTodo(projectId, createdById, assignedToId, todo);
    }

    @PostMapping("/user/{userId}")
    public TodoResponseDTO createTodoForUser(@PathVariable Long userId,
                                             @RequestBody Todo todo) {
        return todoService.createTodoForUser(userId, todo);
    }

    @GetMapping("/user/{userId}")
    public List<TodoResponseDTO> getTodosByUser(@PathVariable Long userId) {
        return todoService.getTodosByUser(userId);
    }

    @GetMapping("/project/{projectId}")
    public List<TodoResponseDTO> getTodosByProject(@PathVariable Long projectId) {
        return todoService.getTodosByProject(projectId);
    }

    @GetMapping("/project/{projectId}/search")
    public List<TodoResponseDTO> searchTodos(@PathVariable Long projectId, @RequestParam("query") String query) {
        return todoService.searchTodos(projectId, query);
    }

    @PutMapping("/{todoId}/complete")
    public TodoResponseDTO markCompleted(@PathVariable Long todoId) {
        return todoService.markCompleted(todoId);
    }

    @PutMapping("/{todoId}/status")
    public TodoResponseDTO updateStatus(@PathVariable Long todoId,
                                        @RequestBody Map<String, String> payload) {
        String status = payload.get("status");
        return todoService.updateStatus(todoId, status);
    }

    @PutMapping("/{todoId}")
    public TodoResponseDTO updateTodo(@PathVariable Long todoId,
                                      @RequestBody Todo todo) {
        return todoService.updateTodo(todoId, todo);
    }

    @DeleteMapping("/{todoId}")
    public Map<String, String> deleteTodo(@PathVariable Long todoId) {
        todoService.deleteTodo(todoId);
        return Map.of("status", "success", "message", "Todo deleted successfully");
    }
}