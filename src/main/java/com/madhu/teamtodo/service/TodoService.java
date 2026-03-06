package com.madhu.teamtodo.service;

import com.madhu.teamtodo.dto.TodoResponseDTO;
import com.madhu.teamtodo.model.Todo;
import com.madhu.teamtodo.model.User;
import com.madhu.teamtodo.repository.TodoRepository;
import com.madhu.teamtodo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TodoService {

    @Autowired
    private TodoRepository todoRepository;

    @Autowired
    private UserRepository userRepository;

   public TodoResponseDTO createTodo(Long userId, Todo todo) {

    User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));

    todo.setUser(user);
    Todo saved = todoRepository.save(todo);

    return new TodoResponseDTO(
            saved.getId(),
            saved.getTitle(),
            saved.getDescription(),
            saved.isCompleted(),
            user.getName()
    );
}

   public List<TodoResponseDTO> getTodosByUser(Long userId) {

    return todoRepository.findByUserId(userId)
            .stream()
            .map(todo -> new TodoResponseDTO(
                    todo.getId(),
                    todo.getTitle(),
                    todo.getDescription(),
                    todo.isCompleted(),
                    todo.getUser().getName()
            ))
            .toList();
}
public TodoResponseDTO markCompleted(Long todoId) {

    Todo todo = todoRepository.findById(todoId)
            .orElseThrow(() -> new RuntimeException("Todo not found"));

    todo.setCompleted(true);
    Todo saved = todoRepository.save(todo);

    return new TodoResponseDTO(
            saved.getId(),
            saved.getTitle(),
            saved.getDescription(),
            saved.isCompleted(),
            saved.getUser().getName()
    );
}
}