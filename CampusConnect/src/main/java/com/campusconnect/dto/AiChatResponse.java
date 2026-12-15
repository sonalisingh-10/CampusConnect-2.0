package com.campusconnect.dto;

import java.util.List;

public class AiChatResponse {

    private String conversationId;
    private String message;
    private String response;
    private List<AiSource> sources;

    public AiChatResponse() {
    }

    public AiChatResponse(
            String conversationId,
            String message,
            String response,
            List<AiSource> sources) {

        this.conversationId = conversationId;
        this.message = message;
        this.response = response;
        this.sources = sources;
    }

    public String getConversationId() {
        return conversationId;
    }

    public String getMessage() {
        return message;
    }

    public String getResponse() {
        return response;
    }

    public List<AiSource> getSources() {
        return sources;
    }
}