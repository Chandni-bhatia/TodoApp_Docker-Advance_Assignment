package com.chandni.todo.controller;

import com.chandni.todo.dto.TodoRequest;
import com.chandni.todo.dto.TodoResponse;
import com.chandni.todo.service.TodoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/todos")
@RequiredArgsConstructor
public class TodoController {

    private final TodoService todoService;

    @GetMapping
    public List<TodoResponse> list() {
        return todoService.findAll().stream()
                .map(TodoResponse::from)
                .toList();
    }

    @GetMapping("/{id}")
    public TodoResponse get(@PathVariable String id) {
        return TodoResponse.from(todoService.findById(id));
    }

    @PostMapping
    public ResponseEntity<TodoResponse> create(@Valid @RequestBody TodoRequest request) {
        TodoResponse created = TodoResponse.from(todoService.create(request));
        return ResponseEntity
                .created(URI.create("/api/todos/" + created.getId()))
                .body(created);
    }

    @PutMapping("/{id}")
    public TodoResponse update(@PathVariable String id, @Valid @RequestBody TodoRequest request) {
        return TodoResponse.from(todoService.update(id, request));
    }

    @PatchMapping("/{id}/toggle")
    public TodoResponse toggle(@PathVariable String id) {
        return TodoResponse.from(todoService.toggleCompleted(id));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String id) {
        todoService.delete(id);
    }
}
