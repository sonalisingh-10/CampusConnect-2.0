package com.campusconnect.controller;

import com.campusconnect.dto.KnowledgeRequest;
import com.campusconnect.entity.CollegeProfile;
import com.campusconnect.entity.KnowledgeDocument;
import com.campusconnect.entity.RecruiterProfile;
import com.campusconnect.entity.User;
import com.campusconnect.repository.CollegeProfileRepository;
import com.campusconnect.repository.RecruiterProfileRepository;
import com.campusconnect.repository.UserRepository;
import com.campusconnect.service.RagService;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai/rag")
public class RagTestController {

    private final RagService ragService;

    private final CollegeProfileRepository
            collegeProfileRepository;

    private final RecruiterProfileRepository
            recruiterProfileRepository;

    private final UserRepository userRepository;

    public RagTestController(
            RagService ragService,
            CollegeProfileRepository collegeProfileRepository,
            RecruiterProfileRepository recruiterProfileRepository,
            UserRepository userRepository) {

        this.ragService =
                ragService;

        this.collegeProfileRepository =
                collegeProfileRepository;

        this.recruiterProfileRepository =
                recruiterProfileRepository;

        this.userRepository =
                userRepository;
    }

    // =========================================================
    // 1. LOAD DEMO KNOWLEDGE
    // =========================================================

    @PostMapping("/load-demo-data")
    public Map<String, String> loadDemoData() {

        ragService.loadCampusConnectKnowledge();

        return Map.of(
                "status",
                "success",

                "message",
                "CampusConnect demo knowledge loaded into Qdrant"
        );
    }

    // =========================================================
    // 2. ADD TEXT KNOWLEDGE
    // =========================================================

    @PostMapping("/knowledge")
    public Map<String, String> addKnowledge(
            @RequestBody KnowledgeRequest request,
            Authentication authentication) {

        OwnerInfo ownerInfo =
                resolveOwner(authentication);

        String visibility =
                resolveVisibility(
                        request.getVisibility(),
                        ownerInfo.ownerType()
                );

        ragService.addKnowledge(
                request.getTitle(),
                request.getContent(),
                request.getCategory(),
                request.getSource(),
                ownerInfo.ownerType(),
                ownerInfo.ownerId(),
                visibility
        );

        return Map.of(
                "status",
                "success",

                "message",
                "Knowledge added successfully",

                "ownerType",
                ownerInfo.ownerType(),

                "ownerId",
                String.valueOf(
                        ownerInfo.ownerId()
                ),

                "visibility",
                visibility
        );
    }

    // =========================================================
    // 3. UPLOAD PDF
    // =========================================================

    @PostMapping(
            value = "/upload",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public Map<String, Object> uploadPdf(
            @RequestParam("file")
            MultipartFile file,

            @RequestParam(
                    value = "category",
                    required = false
            )
            String category,

            @RequestParam(
                    value = "source",
                    required = false
            )
            String source,

            @RequestParam(
                    value = "visibility",
                    required = false
            )
            String visibility,

            Authentication authentication)
            throws IOException {

        if (file == null ||
                file.isEmpty()) {

            throw new IllegalArgumentException(
                    "PDF file is required"
            );
        }

        String fileName =
                file.getOriginalFilename();

        if (fileName == null ||
                fileName.isBlank()) {

            throw new IllegalArgumentException(
                    "PDF file name is required"
            );
        }

        if (!fileName
                .toLowerCase()
                .endsWith(".pdf")) {

            throw new IllegalArgumentException(
                    "Only PDF files are supported"
            );
        }

        OwnerInfo ownerInfo =
                resolveOwner(authentication);

        String resolvedVisibility =
                resolveVisibility(
                        visibility,
                        ownerInfo.ownerType()
                );

        int chunks =
                ragService.addPdfKnowledge(
                        file,
                        category,
                        source,
                        ownerInfo.ownerType(),
                        ownerInfo.ownerId(),
                        resolvedVisibility
                );

        return Map.of(
                "status",
                "success",

                "message",
                "PDF processed and added to Qdrant",

                "fileName",
                fileName,

                "chunksCreated",
                chunks,

                "ownerType",
                ownerInfo.ownerType(),

                "ownerId",
                ownerInfo.ownerId(),

                "visibility",
                resolvedVisibility
        );
    }

    // =========================================================
    // 4. SEARCH KNOWLEDGE
    // =========================================================

    @GetMapping("/search")
    public List<Map<String, Object>> search(
            @RequestParam String query) {

        if (query == null ||
                query.isBlank()) {

            throw new IllegalArgumentException(
                    "Search query is required"
            );
        }

        return ragService.search(query)
                .stream()
                .map(document ->
                        Map.of(
                                "id",
                                (Object) document.getId(),

                                "content",
                                document.getText(),

                                "metadata",
                                document.getMetadata(),

                                "score",
                                document.getScore()
                        )
                )
                .toList();
    }

    // =========================================================
    // 5. LIST MY DOCUMENTS
    // =========================================================

    @GetMapping("/documents")
    public List<Map<String, Object>> getDocuments(
            Authentication authentication) {

        OwnerInfo ownerInfo =
                resolveOwner(authentication);

        List<KnowledgeDocument> documents;

        if ("ADMIN".equals(ownerInfo.ownerType())) {

            documents =
                    ragService.getAllDocuments();

        } else {

            documents =
                    ragService.getMyDocuments(
                            ownerInfo.ownerType(),
                            ownerInfo.ownerId()
                    );
        }

        return documents
                .stream()
                .map(document ->
                        Map.of(
                                "id",
                                (Object) document.getId(),

                                "fileName",
                                document.getFileName(),

                                "category",
                                document.getCategory(),

                                "source",
                                document.getSource(),

                                "ownerType",
                                document.getOwnerType(),

                                "ownerId",
                                document.getOwnerId(),

                                "visibility",
                                document.getVisibility(),

                                "chunkCount",
                                document.getChunkCount(),

                                "createdAt",
                                document.getCreatedAt(),

                                "updatedAt",
                                document.getUpdatedAt()
                        )
                )
                .toList();
    }

    // =========================================================
    // 6. DELETE DOCUMENT
    // =========================================================

    @DeleteMapping("/documents/{id}")
    public Map<String, Object> deleteDocument(
            @PathVariable Long id,
            Authentication authentication) {

        OwnerInfo ownerInfo =
                resolveOwner(authentication);

        boolean isAdmin =
                "ADMIN".equals(
                        ownerInfo.ownerType()
                );

        ragService.deleteDocument(
                id,
                ownerInfo.ownerType(),
                ownerInfo.ownerId(),
                isAdmin
        );

        return Map.of(
                "status",
                "success",

                "message",
                "Document deleted successfully",

                "documentId",
                id
        );
    }

    // =========================================================
    // 7. REPLACE / UPDATE DOCUMENT
    // =========================================================

    @PutMapping(
            value = "/documents/{id}",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public Map<String, Object> replaceDocument(
            @PathVariable Long id,

            @RequestParam("file")
            MultipartFile file,

            @RequestParam(
                    value = "category",
                    required = false
            )
            String category,

            @RequestParam(
                    value = "source",
                    required = false
            )
            String source,

            @RequestParam(
                    value = "visibility",
                    required = false
            )
            String visibility,

            Authentication authentication)
            throws IOException {

        if (file == null ||
                file.isEmpty()) {

            throw new IllegalArgumentException(
                    "Replacement PDF is required"
            );
        }

        String fileName =
                file.getOriginalFilename();

        if (fileName == null ||
                !fileName
                        .toLowerCase()
                        .endsWith(".pdf")) {

            throw new IllegalArgumentException(
                    "Only PDF files are supported"
            );
        }

        OwnerInfo ownerInfo =
                resolveOwner(authentication);

        boolean isAdmin =
                "ADMIN".equals(
                        ownerInfo.ownerType()
                );

        int chunks =
                ragService.replaceDocument(
                        id,
                        file,
                        category,
                        source,
                        visibility,
                        ownerInfo.ownerType(),
                        ownerInfo.ownerId(),
                        isAdmin
                );

        return Map.of(
                "status",
                "success",

                "message",
                "Document replaced successfully",

                "documentId",
                id,

                "fileName",
                fileName,

                "chunksCreated",
                chunks
        );
    }

    // =========================================================
    // 8. RESOLVE AUTHENTICATED OWNER
    // =========================================================

    private OwnerInfo resolveOwner(
            Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated() ||
                authentication.getName() == null ||
                authentication.getName().isBlank()) {

            throw new IllegalArgumentException(
                    "Authenticated user is required"
            );
        }

        String email =
                authentication.getName();

        // -----------------------------------------------------
        // ADMIN
        // -----------------------------------------------------

        boolean isAdmin =
                authentication.getAuthorities()
                        .stream()
                        .anyMatch(authority ->
                                authority.getAuthority()
                                        .equals("ROLE_ADMIN")
                        );

        if (isAdmin) {

            User user =
                    userRepository
                            .findByEmail(email)
                            .orElseThrow(() ->
                                    new IllegalArgumentException(
                                            "User not found"
                                    )
                            );

            return new OwnerInfo(
                    "ADMIN",
                    user.getId()
            );
        }

        // -----------------------------------------------------
        // COLLEGE
        // -----------------------------------------------------

        boolean isCollege =
                authentication.getAuthorities()
                        .stream()
                        .anyMatch(authority ->
                                authority.getAuthority()
                                        .equals("ROLE_COLLEGE")
                        );

        if (isCollege) {

            CollegeProfile collegeProfile =
                    collegeProfileRepository
                            .findByUser_Email(email)
                            .orElseThrow(() ->
                                    new IllegalArgumentException(
                                            "College profile not found"
                                    )
                            );

            return new OwnerInfo(
                    "COLLEGE",
                    collegeProfile.getId()
            );
        }

        // -----------------------------------------------------
        // RECRUITER
        // -----------------------------------------------------

        boolean isRecruiter =
                authentication.getAuthorities()
                        .stream()
                        .anyMatch(authority ->
                                authority.getAuthority()
                                        .equals("ROLE_RECRUITER")
                        );

        if (isRecruiter) {

            RecruiterProfile recruiterProfile =
                    recruiterProfileRepository
                            .findByUser_Email(email)
                            .orElseThrow(() ->
                                    new IllegalArgumentException(
                                            "Recruiter profile not found"
                                    )
                            );

            return new OwnerInfo(
                    "RECRUITER",
                    recruiterProfile.getId()
            );
        }

        // -----------------------------------------------------
        // STUDENT
        // -----------------------------------------------------

        throw new IllegalArgumentException(
                "This role is not allowed to manage knowledge"
        );
    }

    // =========================================================
    // 9. RESOLVE VISIBILITY
    // =========================================================

    private String resolveVisibility(
            String requestedVisibility,
            String ownerType) {

        if (requestedVisibility != null &&
                !requestedVisibility.isBlank()) {

            String normalized =
                    requestedVisibility
                            .trim()
                            .toUpperCase();

            if (!normalized.equals("PUBLIC") &&
                    !normalized.equals("PRIVATE")) {

                throw new IllegalArgumentException(
                        "Visibility must be PUBLIC or PRIVATE"
                );
            }

            return normalized;
        }

        if ("ADMIN".equals(ownerType)) {
            return "PUBLIC";
        }

        return "PRIVATE";
    }

    // =========================================================
    // 10. OWNER RECORD
    // =========================================================

    private record OwnerInfo(
            String ownerType,
            Long ownerId
    ) {
    }
}