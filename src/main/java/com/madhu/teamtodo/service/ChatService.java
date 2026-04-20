package com.madhu.teamtodo.service;

import com.madhu.teamtodo.model.*;
import com.madhu.teamtodo.repository.*;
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
    private TeamRepository teamRepository;

    /**
     * Save a message to the chat.
     * @param userId The ID of the user sending the message.
     * @param teamId The ID of the team the message is related to.
     * @param content The content of the message.
     * @param username The username of the user sending the message.
     * @return The saved chat message.
     */
    public ChatMessage saveMessage(Long userId, Long teamId, String content, String username) {

        // Retrieve the user by ID
        User user = userRepository.findById(userId)
            .orElse(null);

        // If the user doesn't exist, print an error and return null
        if (user == null) {
            System.out.println("User not found for id: " + userId);
            return null;
        }

        // Retrieve the team by ID
        Team team = teamRepository.findById(teamId)
            .orElseThrow(() -> new RuntimeException("Team not found"));

        // Create a new ChatMessage
        ChatMessage message = new ChatMessage();
        message.setContent(content);
        message.setTimestamp(LocalDateTime.now());  // Set the current time as the timestamp
        message.setSenderId(user.getId());
        message.setTeamId(team.getId());
        message.setSenderName(username);  // Set the username
        message.setType("CHAT");

        // Save and return the message
        return chatMessageRepository.save(message);
    }
}