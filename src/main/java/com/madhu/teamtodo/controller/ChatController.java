package com.madhu.teamtodo.controller;

import com.madhu.teamtodo.model.ChatMessage;
import com.madhu.teamtodo.repository.ChatMessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
public class ChatController {

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    @GetMapping("/messages")
    public List<ChatMessage> getChatHistory(@RequestParam(required = false) Long teamId) {
        if (teamId != null) {
            return chatMessageRepository.findByTeamIdOrderByTimestampAsc(teamId);
        }
        return chatMessageRepository.findAllByOrderByTimestampAsc();
    }

    @GetMapping("/messages/team/{teamId}")
    public List<ChatMessage> getTeamChatHistory(@PathVariable Long teamId) {
        return chatMessageRepository.findByTeamIdOrderByTimestampAsc(teamId);
    }
}
