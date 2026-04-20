package com.madhu.teamtodo.model;

import jakarta.persistence.*;
import java.util.List;
import java.util.ArrayList;

@Entity
public class Todo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String description;
    private boolean completed = false;

    @Column(nullable = true)
    private String status = "BACKLOG"; // BACKLOG, IN_PROGRESS, REVIEW, DONE

    private String category;

    @ElementCollection
    private List<String> tags = new ArrayList<>();

    @ManyToOne
    @JoinColumn(name = "created_by_id", nullable = false)
    private User createdBy;

    @ManyToOne
    @JoinColumn(name = "assigned_to_id")
    private User assignedTo;

    @ManyToOne
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @org.hibernate.annotations.CreationTimestamp
    private java.time.LocalDateTime createdAt;

    public Todo() {}

    public Todo(String title, String description) {
        this.title = title;
        this.description = description;
    }

    // --- Getters ---
    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public boolean isCompleted() { return completed; }
    public String getStatus() { return status; }
    public String getCategory() { return category; }
    public List<String> getTags() { return tags; }
    public User getCreatedBy() { return createdBy; }
    public User getAssignedTo() { return assignedTo; }
    public Project getProject() { return project; }
    public java.time.LocalDateTime getCreatedAt() { return createdAt; }

    // --- Setters ---
    public void setTitle(String title) { this.title = title; }
    public void setDescription(String description) { this.description = description; }
    public void setCompleted(boolean completed) { this.completed = completed; }
    public void setStatus(String status) { this.status = status; }
    public void setCategory(String category) { this.category = category; }
    public void setTags(List<String> tags) { this.tags = tags; }
    public void setCreatedBy(User createdBy) { this.createdBy = createdBy; }
    public void setAssignedTo(User assignedTo) { this.assignedTo = assignedTo; }
    public void setProject(Project project) { this.project = project; }
}