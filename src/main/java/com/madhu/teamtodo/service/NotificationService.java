package com.madhu.teamtodo.service;

import com.madhu.teamtodo.model.Notification;
import com.madhu.teamtodo.model.User;
import com.madhu.teamtodo.repository.NotificationRepository;
import com.madhu.teamtodo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    public void createAndSendNotification(Long userId, String message, String type) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) return;

        Notification notify = new Notification();
        notify.setUser(user);
        notify.setMessage(message);
        notify.setType(type);
        notify.setRead(false);

        Notification saved = notificationRepository.save(notify);

        // Broadcast to specific user
        messagingTemplate.convertAndSend("/topic/notifications/" + userId, saved);
    }

    public List<Notification> getNotificationsForUser(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public Notification markAsRead(Long notificationId) {
        Notification notify = notificationRepository.findById(notificationId).orElseThrow(() -> new RuntimeException("Not found"));
        notify.setRead(true);
        return notificationRepository.save(notify);
    }
}
