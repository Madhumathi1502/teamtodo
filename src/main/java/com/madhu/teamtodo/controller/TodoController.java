package com.madhu.teamtodo.controller;

import com.madhu.teamtodo.dto.TodoResponseDTO;
import com.madhu.teamtodo.model.Todo;
import com.madhu.teamtodo.service.TodoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;


import java.util.List;

@RestController
@RequestMapping("/todos")
public class TodoController {

    @Autowired
    private TodoService todoService;

  @PostMapping("/user/{userId}")
public TodoResponseDTO createTodo(@PathVariable Long userId,
                                  @RequestBody Todo todo) {
    return todoService.createTodo(userId, todo);
}

   @GetMapping("/user/{userId}")
public List<TodoResponseDTO> getTodosByUser(@PathVariable Long userId) {
    return todoService.getTodosByUser(userId);
}

  @PutMapping("/{todoId}/complete")
public TodoResponseDTO markCompleted(@PathVariable Long todoId) {
    return todoService.markCompleted(todoId);
}
}