package com.chandni.todo.service;

public class TodoNotFoundException extends RuntimeException {

    public TodoNotFoundException(String id) {
        super("Todo with id '" + id + "' was not found");
    }
}
