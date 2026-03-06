package com.madhu.teamtodo.repository;

import com.madhu.teamtodo.model.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    List<ChatMessage> findByTeamId(Long teamId);
}