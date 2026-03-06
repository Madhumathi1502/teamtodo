package com.madhu.teamtodo.dto;

public class ChatRequest {

    private Long userId;
    private Long teamId;
    private String content;

    public Long getUserId() { 
        return userId; 
    }

    public Long getTeamId() { 
        return teamId; 
    }

    public String getContent() { 
        return content; 
    }

    public void setUserId(Long userId) { 
        this.userId = userId; 
    }

    public void setTeamId(Long teamId) { 
        this.teamId = teamId; 
    }

    public void setContent(String content) { 
        this.content = content; 
    }
}