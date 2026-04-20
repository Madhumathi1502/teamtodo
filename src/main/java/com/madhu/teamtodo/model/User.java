package com.madhu.teamtodo.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "users")  // IMPORTANT: avoid PostgreSQL reserved keyword "user"
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String password;

    private String username;
    
    @Column(columnDefinition = "TEXT")
    private String bio;
    
    private String timezone;
    
    private String role = "Member"; // Owner, Admin, Member, Viewer

    @com.fasterxml.jackson.annotation.JsonIgnore
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private java.util.List<ProjectMember> projectMemberships = new java.util.ArrayList<>();
}