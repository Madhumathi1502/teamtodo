package com.madhu.teamtodo.dto;

public class TodoResponseDTO {

    private Long id;
    private String title;
    private String description;
    private boolean completed;
    private String userName;

    public TodoResponseDTO(Long id, String title, String description, boolean completed, String userName) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.completed = completed;
        this.userName = userName;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public boolean isCompleted() { return completed; }
    public String getUserName() { return userName; }

}
