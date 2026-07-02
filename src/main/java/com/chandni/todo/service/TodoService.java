package com.chandni.todo.service;

import com.chandni.todo.dto.TodoRequest;
import com.chandni.todo.model.Todo;
import com.chandni.todo.repository.TodoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TodoService {

    private final TodoRepository todoRepository;

    public List<Todo> findAll() {
        return todoRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
    }

    public Todo findById(String id) {
        return todoRepository.findById(id)
                .orElseThrow(() -> new TodoNotFoundException(id));
    }

    public Todo create(TodoRequest request) {
        Instant now = Instant.now();
        Todo todo = Todo.builder()
                .title(request.getTitle().trim())
                .description(request.getDescription())
                .createdAt(now)
                .updatedAt(now)
                .build();
        return todoRepository.save(todo);
    }

    public Todo update(String id, TodoRequest request) {
        Todo existing = findById(id);
        existing.setTitle(request.getTitle().trim());
        existing.setDescription(request.getDescription());
        existing.setUpdatedAt(Instant.now());
        return todoRepository.save(existing);
    }

    public Todo toggleCompleted(String id) {
        Todo existing = findById(id);
        existing.setCompleted(true);
        existing.setUpdatedAt(Instant.now());
        return todoRepository.save(existing);
    }

    public void delete(String id) {
        if (!todoRepository.existsById(id)) {
            throw new TodoNotFoundException(id);
        }
        todoRepository.deleteById(id);
    }
}
