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
     * This method handles incoming messages and sends them to the appropriate channel.
     * @param chatMessage The incoming chat message
     */
   @MessageMapping("/chat.send")
public void sendMessage(@Payload Map<String, Object> payload) {
    Long userId = Long.parseLong(payload.get("userId").toString());
    Long teamId = Long.parseLong(payload.get("teamId").toString());
    String content = payload.get("content").toString();
    String username = payload.get("username").toString();

    ChatMessage savedMessage = chatService.saveMessage(userId, teamId, content, username);

    if (savedMessage != null) {
        messagingTemplate.convertAndSend("/topic/team/" + teamId, savedMessage);
    }
}
}