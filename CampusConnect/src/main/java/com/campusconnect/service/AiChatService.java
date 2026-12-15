package com.campusconnect.service;

import com.campusconnect.dto.AiChatResponse;
import com.campusconnect.dto.AiSource;
import com.campusconnect.exception.AiQuotaExceededException;
import com.google.genai.errors.ClientException;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.ChatClientResponse;
import org.springframework.ai.chat.client.advisor.MessageChatMemoryAdvisor;
import org.springframework.ai.chat.client.advisor.vectorstore.QuestionAnswerAdvisor;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.document.Document;
import org.springframework.ai.reader.pdf.PagePdfDocumentReader;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class AiChatService {

    private final ChatClient chatClient;
    private final QuestionAnswerAdvisor ragAdvisor;

    public AiChatService(
            ChatClient.Builder chatClientBuilder,
            ChatMemory chatMemory,
            VectorStore vectorStore,
            CampusConnectAiTools aiTools) {

        this.ragAdvisor =
                QuestionAnswerAdvisor
                        .builder(vectorStore)
                        .build();

        this.chatClient = chatClientBuilder

                // -------------------------------------------------
                // SYSTEM INSTRUCTIONS
                // -------------------------------------------------

                .defaultSystem("""
                        You are CampusConnect AI.

                        Answer users naturally, clearly and accurately.

                        Use CampusConnect database tools whenever the
                        user asks about live or personal CampusConnect
                        information such as:

                        - the student's own profile
                        - the student's admission applications
                        - the student's job applications
                        - available courses
                        - open jobs and internships
                        - the recruiter's own company profile
                        - the recruiter's own jobs
                        - applicants for the recruiter's own jobs

                        Use retrieved document knowledge when the user
                        explicitly asks about uploaded documents, PDFs,
                        research papers, files, or information contained
                        in uploaded knowledge.

                        Do not invent database information.

                        Do not invent document information.

                        When the required information is unavailable,
                        clearly say that it is not available.
                        """)

                // -------------------------------------------------
                // MYSQL AI TOOLS
                // -------------------------------------------------

                .defaultTools(aiTools)

                // -------------------------------------------------
                // CHAT MEMORY ONLY
                // RAG IS NO LONGER A DEFAULT ADVISOR
                // -------------------------------------------------

                .defaultAdvisors(
                        MessageChatMemoryAdvisor
                                .builder(chatMemory)
                                .build()
                )

                .build();
    }

    // =========================================================
    // MAIN CHAT METHOD
    // =========================================================

    public AiChatResponse chat(
            String conversationId,
            String message,
            String userId,
            String role,
            Long ownerId) {

        // -------------------------------------------------
        // Validation
        // -------------------------------------------------

        if (userId == null || userId.isBlank()) {
            throw new IllegalArgumentException(
                    "User identity is required"
            );
        }

        if (conversationId == null ||
                conversationId.isBlank()) {

            throw new IllegalArgumentException(
                    "Conversation ID is required"
            );
        }

        if (message == null || message.isBlank()) {
            throw new IllegalArgumentException(
                    "Message is required"
            );
        }

        if (role == null || role.isBlank()) {
            throw new IllegalArgumentException(
                    "User role is required"
            );
        }

        // -------------------------------------------------
        // Secure conversation ID
        // -------------------------------------------------

        String rawConversationKey =
                userId + "::" + conversationId;

        String securedConversationId =
                UUID.nameUUIDFromBytes(
                        rawConversationKey.getBytes(
                                StandardCharsets.UTF_8
                        )
                ).toString();

        // -------------------------------------------------
        // RAG access filter
        // -------------------------------------------------

        String filterExpression =
                buildFilterExpression(
                        role,
                        ownerId
                );

        // -------------------------------------------------
        // Decide whether RAG is needed
        // -------------------------------------------------

        boolean useRag =
                shouldUseRag(message);

        // -------------------------------------------------
        // Chat execution
        // -------------------------------------------------

        ChatClientResponse clientResponse;

        try {

            clientResponse =
                    chatClient
                            .prompt()
                            .user(message)

                            // ---------------------------------
                            // Secure authenticated context
                            // ---------------------------------

                            .toolContext(
                                    Map.of(
                                            "userEmail",
                                            userId
                                    )
                            )

                            // ---------------------------------
                            // Advisors
                            // ---------------------------------

                            .advisors(advisor -> {

                                // -----------------------------
                                // Chat memory
                                // -----------------------------

                                advisor.param(
                                        ChatMemory.CONVERSATION_ID,
                                        securedConversationId
                                );

                                // -----------------------------
                                // Conditional RAG
                                // -----------------------------

                                if (useRag) {

                                    advisor.advisors(
                                            ragAdvisor
                                    );

                                    if (filterExpression != null) {

                                        advisor.param(
                                                QuestionAnswerAdvisor
                                                        .FILTER_EXPRESSION,
                                                filterExpression
                                        );
                                    }
                                }
                            })

                            .call()
                            .chatClientResponse();

        } catch (RuntimeException ex) {

            if (isGeminiQuotaError(ex)) {

                throw new AiQuotaExceededException(
                        "The AI service quota has been exceeded. Please try again later.",
                        ex
                );
            }

            throw ex;
        }

        // -------------------------------------------------
        // Validate AI response
        // -------------------------------------------------

        if (clientResponse.chatResponse() == null ||
                clientResponse.chatResponse().getResult() == null ||
                clientResponse.chatResponse()
                        .getResult()
                        .getOutput() == null) {

            throw new IllegalStateException(
                    "AI response was empty"
            );
        }

        String response =
                clientResponse
                        .chatResponse()
                        .getResult()
                        .getOutput()
                        .getText();

        // -------------------------------------------------
        // Sources
        // Only available when RAG was used
        // -------------------------------------------------

        List<AiSource> sources =
                useRag
                        ? extractSources(clientResponse)
                        : List.of();

        return new AiChatResponse(
                conversationId,
                message,
                response,
                sources
        );
    }

    // =========================================================
    // CONDITIONAL RAG DETECTION
    // =========================================================

    private boolean shouldUseRag(
            String message) {

        String text =
                message
                        .toLowerCase()
                        .trim();

        // -------------------------------------------------
        // Explicit document / PDF / uploaded knowledge
        // -------------------------------------------------

        String[] ragKeywords = {

                "uploaded document",
                "uploaded pdf",
                "uploaded file",
                "the document",
                "this document",
                "that document",
                "from the document",
                "in the document",
                "according to the document",
                "according to the pdf",
                "according to the uploaded",
                "what does the document say",
                "what does the pdf say",
                "what does the paper say",
                "research paper",
                "paper says",
                "pdf says",
                "document says",
                "uploaded knowledge",
                "uploaded file",
                "uploaded pdf",
                "from the pdf",
                "in the pdf",
                "from the paper",
                "in the paper"
        };

        for (String keyword :
                ragKeywords) {

            if (text.contains(keyword)) {
                return true;
            }
        }

        return false;
    }

    // =========================================================
    // GEMINI QUOTA ERROR DETECTION
    // =========================================================

    private boolean isGeminiQuotaError(
            Throwable throwable) {

        Throwable current =
                throwable;

        while (current != null) {

            if (current instanceof ClientException) {

                String message =
                        current.getMessage();

                if (message != null) {

                    String normalized =
                            message.toLowerCase();

                    if (normalized.contains("429")
                            || normalized.contains("quota")) {

                        return true;
                    }
                }
            }

            String message =
                    current.getMessage();

            if (message != null) {

                String normalized =
                        message.toLowerCase();

                if (normalized.contains("quota exceeded")
                        || normalized.contains("429")) {

                    return true;
                }
            }

            current =
                    current.getCause();
        }

        return false;
    }

    // =========================================================
    // RAG ACCESS FILTER
    // =========================================================

    private String buildFilterExpression(
            String role,
            Long ownerId) {

        String normalizedRole =
                role.toUpperCase();

        // -------------------------------------------------
        // ADMIN
        // -------------------------------------------------

        if ("ADMIN".equals(normalizedRole)) {
            return null;
        }

        // -------------------------------------------------
        // STUDENT
        // -------------------------------------------------

        if ("STUDENT".equals(normalizedRole)) {

            return
                    "ownerType == 'PUBLIC' " +
                            "|| visibility == 'PUBLIC'";
        }

        // -------------------------------------------------
        // COLLEGE
        // -------------------------------------------------

        if ("COLLEGE".equals(normalizedRole)) {

            if (ownerId == null) {

                throw new IllegalArgumentException(
                        "College owner ID is required"
                );
            }

            return
                    "ownerType == 'PUBLIC' " +
                            "|| visibility == 'PUBLIC' " +
                            "|| (ownerType == 'COLLEGE' " +
                            "&& ownerId == " + ownerId + ")";
        }

        // -------------------------------------------------
        // RECRUITER
        // -------------------------------------------------

        if ("RECRUITER".equals(normalizedRole)) {

            if (ownerId == null) {

                throw new IllegalArgumentException(
                        "Recruiter owner ID is required"
                );
            }

            return
                    "ownerType == 'PUBLIC' " +
                            "|| visibility == 'PUBLIC' " +
                            "|| (ownerType == 'RECRUITER' " +
                            "&& ownerId == " + ownerId + ")";
        }

        // -------------------------------------------------
        // Fail safe
        // -------------------------------------------------

        return
                "ownerType == 'PUBLIC' " +
                        "|| visibility == 'PUBLIC'";
    }

    // =========================================================
    // EXTRACT RAG SOURCES
    // =========================================================

    private List<AiSource> extractSources(
            ChatClientResponse clientResponse) {

        Object retrievedDocuments =
                clientResponse.context().get(
                        QuestionAnswerAdvisor.RETRIEVED_DOCUMENTS
                );

        if (!(retrievedDocuments instanceof List<?> documents)) {

            return List.of();
        }

        Map<String, AiSource> uniqueSources =
                new LinkedHashMap<>();

        for (Object item :
                documents) {

            if (!(item instanceof Document document)) {
                continue;
            }

            Map<String, Object> metadata =
                    document.getMetadata();

            String fileName =
                    getString(
                            metadata,
                            PagePdfDocumentReader
                                    .METADATA_FILE_NAME
                    );

            String title =
                    getString(
                            metadata,
                            "title"
                    );

            String source =
                    getString(
                            metadata,
                            "source"
                    );

            String category =
                    getString(
                            metadata,
                            "category"
                    );

            Integer pageStart =
                    getInteger(
                            metadata,
                            PagePdfDocumentReader
                                    .METADATA_START_PAGE_NUMBER
                    );

            Integer pageEnd =
                    getInteger(
                            metadata,
                            PagePdfDocumentReader
                                    .METADATA_END_PAGE_NUMBER
                    );

            String name;

            if (fileName != null &&
                    !fileName.isBlank()) {

                name = fileName;

            } else if (title != null &&
                    !title.isBlank()) {

                name = title;

            } else if (source != null &&
                    !source.isBlank()) {

                name = source;

            } else {

                name =
                        "CampusConnect Knowledge";
            }

            String uniqueKey =
                    name + "|" +
                            pageStart + "|" +
                            pageEnd + "|" +
                            source;

            AiSource aiSource =
                    new AiSource(
                            name,
                            source,
                            category,
                            pageStart,
                            pageEnd,
                            document.getScore()
                    );

            uniqueSources.putIfAbsent(
                    uniqueKey,
                    aiSource
            );
        }

        return new ArrayList<>(
                uniqueSources.values()
        );
    }

    // =========================================================
    // METADATA HELPERS
    // =========================================================

    private String getString(
            Map<String, Object> metadata,
            String key) {

        Object value =
                metadata.get(key);

        return value == null
                ? null
                : value.toString();
    }

    private Integer getInteger(
            Map<String, Object> metadata,
            String key) {

        Object value =
                metadata.get(key);

        if (value == null) {
            return null;
        }

        if (value instanceof Number number) {
            return number.intValue();
        }

        try {

            return Integer.parseInt(
                    value.toString()
            );

        } catch (NumberFormatException ex) {

            return null;
        }
    }
}