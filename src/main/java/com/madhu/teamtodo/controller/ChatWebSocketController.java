package com.madhu.teamtodo.controller;


import com.madhu.teamtodo.service.ChatService;
import com.madhu.teamtodo.model.ChatMessage;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
public class ChatWebSocketController {

    @Autowired
    private ChatService chatService;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    /**
     * Handles incoming STOMP messages from /app/chat.send and broadcasts to /topic/team/{teamId}.
     */
    @MessageMapping("/chat.send")
    public void sendMessage(@Payload Map<String, Object> payload) {
        if (payload == null) {
            return;
        }

        Object userIdRaw = payload.get("userId");
        Object teamIdRaw = payload.get("teamId");
        if (userIdRaw == null || teamIdRaw == null) {
            return;
        }

        Long userId = Long.parseLong(userIdRaw.toString());
        Long teamId = Long.parseLong(teamIdRaw.toString());
        String username = payload.get("username") != null ? payload.get("username").toString() : "Anonymous";

        String type = "CHAT";
        if (payload.containsKey("type") && payload.get("type") != null) {
            type = payload.get("type").toString();
        }

        if ("TYPING".equalsIgnoreCase(type)) {
            ChatMessage typingMsg = new ChatMessage();
            typingMsg.setSenderId(userId);
            typingMsg.setSenderName(username);
            typingMsg.setTeamId(teamId);
            typingMsg.setType("TYPING");
            messagingTemplate.convertAndSend("/topic/team/" + teamId, typingMsg);
            return;
        }

        Object contentRaw = payload.get("content");
        if (contentRaw == null || contentRaw.toString().isBlank()) {
            return;
        }

        String content = contentRaw.toString();
        ChatMessage savedMessage = chatService.saveMessage(userId, teamId, content, username);

        if (savedMessage != null) {
            savedMessage.setType("CHAT");
            messagingTemplate.convertAndSend("/topic/team/" + teamId, savedMessage);
        }
    }
}
