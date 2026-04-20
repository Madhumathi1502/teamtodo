package com.madhu.teamtodo.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user; // Recipient

    private String message;

    private String type; // TASK_ASSIGNED, TASK_UPDATED, CHAT_MESSAGE

    private boolean isRead = false;

    @CreationTimestamp
    private LocalDateTime createdAt;
}
