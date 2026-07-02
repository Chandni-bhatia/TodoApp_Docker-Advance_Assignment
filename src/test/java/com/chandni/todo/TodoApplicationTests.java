package com.chandni.todo;

import com.chandni.todo.dto.TodoResponse;
import com.chandni.todo.model.Todo;
import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Smoke tests that do not require a running MongoDB instance.
 * Full integration tests can be added with Testcontainers or an embedded Mongo.
 */
class TodoApplicationTests {

    @Test
    void todoResponseMapsAllFields() {
        Instant now = Instant.now();
        Todo todo = Todo.builder()
                .id("abc")
                .title("Buy milk")
                .description("2 liters")
                .completed(true)
                .createdAt(now)
                .updatedAt(now)
                .build();

        TodoResponse response = TodoResponse.from(todo);

        assertEquals("abc", response.getId());
        assertEquals("Buy milk", response.getTitle());
        assertEquals("2 liters", response.getDescription());
        assertTrue(response.isCompleted());
        assertEquals(now, response.getCreatedAt());
        assertEquals(now, response.getUpdatedAt());
    }
}
