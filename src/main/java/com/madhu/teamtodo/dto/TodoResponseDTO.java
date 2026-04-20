package com.madhu.teamtodo.dto;

import java.util.List;

public class TodoResponseDTO {

    private Long id;
    private String title;
    private String description;
    private boolean completed;
    private String status;
    private String category;
    private List<String> tags;
    private Long projectId;
    private Long assignedToId;
    private String assigneeName;

    public TodoResponseDTO(Long id, String title, String description, boolean completed, 
                           String status, String category, List<String> tags, 
                           Long projectId, Long assignedToId, String assigneeName) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.completed = completed;
        this.status = status;
        this.category = category;
        this.tags = tags;
        this.projectId = projectId;
        this.assignedToId = assignedToId;
        this.assigneeName = assigneeName;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public boolean isCompleted() { return completed; }
    public String getStatus() { return status; }
    public String getCategory() { return category; }
    public List<String> getTags() { return tags; }
    public Long getProjectId() { return projectId; }
    public Long getAssignedToId() { return assignedToId; }
    public String getAssigneeName() { return assigneeName; }

}
