package com.madhu.teamtodo.service;

import com.madhu.teamtodo.model.ChatMessage;
import com.madhu.teamtodo.model.User;
import com.madhu.teamtodo.repository.ChatMessageRepository;
import com.madhu.teamtodo.repository.ProjectRepository;
import com.madhu.teamtodo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class ChatService {

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProjectRepository projectRepository;

    /**
     * Save a message to the chat.
     * @param userId The ID of the user sending the message.
     * @param teamId The ID of the team/project the message is related to.
     * @param content The content of the message.
     * @param username The username of the user sending the message.
     * @return The saved chat message.
     */
    public ChatMessage saveMessage(Long userId, Long teamId, String content, String username) {
        User user = userId != null ? userRepository.findById(userId).orElse(null) : null;

        String senderName = username;
        if ((senderName == null || senderName.trim().isEmpty()) && user != null) {
            senderName = user.getName() != null ? user.getName() : user.getUsername();
        }
        if (senderName == null || senderName.trim().isEmpty()) {
            senderName = "Anonymous";
        }

        ChatMessage message = new ChatMessage();
        message.setContent(content);
        message.setTimestamp(LocalDateTime.now());
        message.setSenderId(userId != null ? userId : (user != null ? user.getId() : 0L));
        message.setTeamId(teamId != null ? teamId : 1L);
        message.setSenderName(senderName);
        message.setType("CHAT");

        return chatMessageRepository.save(message);
    }
}