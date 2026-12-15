package com.campusconnect.service;

import com.campusconnect.entity.KnowledgeDocument;
import com.campusconnect.repository.KnowledgeDocumentRepository;
import org.springframework.ai.document.Document;
import org.springframework.ai.document.DocumentReader;
import org.springframework.ai.reader.pdf.PagePdfDocumentReader;
import org.springframework.ai.transformer.splitter.TokenTextSplitter;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.core.io.InputStreamResource;
import com.campusconnect.exception.ConflictException;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;


@Service
public class RagService {

    private final VectorStore vectorStore;
    private final KnowledgeDocumentRepository
            knowledgeDocumentRepository;

    public RagService(
            VectorStore vectorStore,
            KnowledgeDocumentRepository knowledgeDocumentRepository) {

        this.vectorStore = vectorStore;

        this.knowledgeDocumentRepository =
                knowledgeDocumentRepository;
    }

    // =========================================================
    // 1. LOAD DEMO KNOWLEDGE
    // =========================================================

    public void loadCampusConnectKnowledge() {

        List<Document> documents = List.of(

                Document.builder()
                        .text("""
                                CampusConnect B.Tech ECE Program

                                Bachelor of Technology in Electronics and Communication Engineering
                                is a 4-year undergraduate program.

                                Eligibility:
                                Students must have completed 10+2 with Physics and Mathematics
                                and the required qualifying examination criteria.

                                Admission:
                                Students can search for the course, check eligibility,
                                review college information, and submit an admission application
                                through the CampusConnect platform.
                                """)
                        .metadata(Map.of(
                                "title",
                                "CampusConnect B.Tech ECE Program",

                                "source",
                                "campusconnect-demo",

                                "category",
                                "course",

                                "course",
                                "B.Tech ECE",

                                "ownerType",
                                "PUBLIC",

                                "visibility",
                                "PUBLIC"
                        ))
                        .build(),

                Document.builder()
                        .text("""
                                CampusConnect Student Admissions

                                Students can discover colleges, compare college information,
                                review courses, check fees and eligibility, submit admission
                                applications, and track application status.

                                Colleges can review student applications and update the
                                admission status of an application.
                                """)
                        .metadata(Map.of(
                                "title",
                                "CampusConnect Student Admissions",

                                "source",
                                "campusconnect-demo",

                                "category",
                                "admission",

                                "ownerType",
                                "PUBLIC",

                                "visibility",
                                "PUBLIC"
                        ))
                        .build(),

                Document.builder()
                        .text("""
                                CampusConnect Jobs and Internships

                                Students can search for jobs and internships based on their
                                skills and interests and can submit applications.

                                Recruiters can create job postings, specify required skills
                                and eligibility, review applicants, shortlist candidates,
                                reject candidates, and hire selected candidates.
                                """)
                        .metadata(Map.of(
                                "title",
                                "CampusConnect Jobs and Internships",

                                "source",
                                "campusconnect-demo",

                                "category",
                                "recruitment",

                                "ownerType",
                                "PUBLIC",

                                "visibility",
                                "PUBLIC"
                        ))
                        .build()
        );

        vectorStore.add(documents);
    }

    // =========================================================
    // 2. ADD DYNAMIC TEXT KNOWLEDGE
    // =========================================================


    public void addKnowledge(
            String title,
            String content,
            String category,
            String source,
            String ownerType,
            Long ownerId,
            String visibility) {

        if (content == null || content.isBlank()) {
            throw new IllegalArgumentException(
                    "Knowledge content is required"
            );
        }

        String safeTitle =
                title == null || title.isBlank()
                        ? "Untitled Knowledge"
                        : title.trim();

        String safeCategory =
                category == null || category.isBlank()
                        ? "general"
                        : category.trim();

        String safeSource =
                source == null || source.isBlank()
                        ? "manual"
                        : source.trim();

        String safeOwnerType =
                ownerType == null || ownerType.isBlank()
                        ? "PUBLIC"
                        : ownerType.trim().toUpperCase();

        String safeVisibility =
                normalizeVisibility(visibility, safeOwnerType);

        // Save document metadata in MySQL
        KnowledgeDocument knowledgeDocument =
                new KnowledgeDocument();

        knowledgeDocument.setFileName(safeTitle);
        knowledgeDocument.setContentHash(
                generateSha256(content.getBytes(StandardCharsets.UTF_8))
        );
        knowledgeDocument.setOwnerType(safeOwnerType);
        knowledgeDocument.setOwnerId(ownerId);
        knowledgeDocument.setVisibility(safeVisibility);
        knowledgeDocument.setCategory(safeCategory);
        knowledgeDocument.setSource(safeSource);
        knowledgeDocument.setChunkCount(1);

        KnowledgeDocument savedDocument =
                knowledgeDocumentRepository.save(knowledgeDocument);

        try {
            Map<String, Object> metadata = new HashMap<>();

            metadata.put("title", safeTitle);
            metadata.put("category", safeCategory);
            metadata.put("source", safeSource);
            metadata.put("ownerType", safeOwnerType);
            metadata.put("visibility", safeVisibility);
            metadata.put("documentId",
                    String.valueOf(savedDocument.getId()));

            if (ownerId != null) {
                metadata.put("ownerId", ownerId);
            }

            Document document =
                    Document.builder()
                            .text(content)
                            .metadata(metadata)
                            .build();

            vectorStore.add(List.of(document));

        } catch (Exception ex) {
            knowledgeDocumentRepository.deleteById(
                    savedDocument.getId()
            );
            throw ex;
        }
    }


    // =========================================================
    // 3. NORMALIZE VISIBILITY
    // =========================================================

    private String normalizeVisibility(
            String visibility,
            String ownerType) {

        if ("PUBLIC".equals(ownerType)) {
            return "PUBLIC";
        }

        String normalizedVisibility =
                visibility == null ||
                        visibility.isBlank()
                        ? "PRIVATE"
                        : visibility
                        .trim()
                        .toUpperCase();

        if (!normalizedVisibility.equals("PUBLIC")
                && !normalizedVisibility.equals("PRIVATE")) {

            throw new IllegalArgumentException(
                    "Visibility must be PUBLIC or PRIVATE"
            );
        }

        return normalizedVisibility;
    }

    // =========================================================
    // 4. ADD PDF KNOWLEDGE
    // =========================================================

    public int addPdfKnowledge(
            MultipartFile file,
            String category,
            String source,
            String ownerType,
            Long ownerId,
            String visibility)
            throws IOException {

        if (file == null || file.isEmpty()) {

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

        String safeCategory =
                category == null || category.isBlank()
                        ? "general"
                        : category.trim();

        String safeSource =
                source == null || source.isBlank()
                        ? "pdf-upload"
                        : source.trim();

        String safeOwnerType =
                ownerType == null || ownerType.isBlank()
                        ? "PUBLIC"
                        : ownerType.trim().toUpperCase();

        String safeVisibility =
                normalizeVisibility(
                        visibility,
                        safeOwnerType
                );

        // -----------------------------------------------------
        // Generate SHA-256 hash
        // -----------------------------------------------------

        byte[] fileBytes =
                file.getBytes();

        String contentHash =
                generateSha256(fileBytes);

        // -----------------------------------------------------
        // Duplicate check
        // -----------------------------------------------------

        boolean duplicateExists;

        if (ownerId != null) {

            duplicateExists =
                    knowledgeDocumentRepository
                            .findByContentHashAndOwnerTypeAndOwnerId(
                                    contentHash,
                                    safeOwnerType,
                                    ownerId
                            )
                            .isPresent();

        } else {

            duplicateExists =
                    knowledgeDocumentRepository
                            .findAll()
                            .stream()
                            .anyMatch(document ->
                                    contentHash.equals(
                                            document.getContentHash()
                                    )
                                            &&
                                            safeOwnerType.equals(
                                                    document.getOwnerType()
                                            )
                                            &&
                                            document.getOwnerId() == null
                            );
        }

        if (duplicateExists) {

            throw new ConflictException(
                    "This PDF has already been uploaded by this owner"
            );
        }

        // -----------------------------------------------------
        // Create document registry record
        // -----------------------------------------------------

        KnowledgeDocument knowledgeDocument =
                new KnowledgeDocument();

        knowledgeDocument.setFileName(
                fileName
        );

        knowledgeDocument.setContentHash(
                contentHash
        );

        knowledgeDocument.setOwnerType(
                safeOwnerType
        );

        knowledgeDocument.setOwnerId(
                ownerId
        );

        knowledgeDocument.setVisibility(
                 safeVisibility
        );

        knowledgeDocument.setCategory(
                safeCategory
        );

        knowledgeDocument.setSource(
                safeSource
        );

        // Save first so Qdrant chunks can reference DB ID
        KnowledgeDocument savedDocument =
                knowledgeDocumentRepository.save(
                        knowledgeDocument
                );

        try {

            // -------------------------------------------------
            // Read PDF
            // -------------------------------------------------

            InputStreamResource resource =
                    new InputStreamResource(
                            new ByteArrayInputStream(fileBytes)
                    );

            DocumentReader pdfReader =
                    new PagePdfDocumentReader(resource);

            List<Document> documents =
                    pdfReader.read();

            if (documents.isEmpty()) {

                throw new IllegalArgumentException(
                        "No readable content found in PDF"
                );
            }

            // -------------------------------------------------
            // Chunk PDF
            // -------------------------------------------------

            TokenTextSplitter splitter =
                    TokenTextSplitter.builder()
                            .withChunkSize(500)
                            .withMinChunkSizeChars(100)
                            .withMinChunkLengthToEmbed(50)
                            .build();

            List<Document> chunks =
                    splitter.transform(
                            documents
                    );

            if (chunks.isEmpty()) {

                throw new IllegalArgumentException(
                        "No readable chunks found in PDF"
                );
            }

            // -------------------------------------------------
            // Enrich chunks
            // -------------------------------------------------

            List<Document> enrichedChunks =
                    new ArrayList<>();

            for (Document document :
                    chunks) {

                Map<String, Object> metadata =
                        new HashMap<>(
                                document.getMetadata()
                        );

                metadata.put(
                        "documentId",
                        String.valueOf(
                                savedDocument.getId()
                        )
                );

                metadata.put(
                        "title",
                        fileName
                );

                metadata.put(
                        "fileName",
                        fileName
                );

                metadata.put(
                        "source",
                        safeSource
                );

                metadata.put(
                        "category",
                        safeCategory
                );

                metadata.put(
                        "ownerType",
                        safeOwnerType
                );

                metadata.put(
                        "visibility",
                        safeVisibility
                );

                metadata.put(
                        "contentHash",
                        contentHash
                );

                if (ownerId != null) {

                    metadata.put(
                            "ownerId",
                            ownerId
                    );
                }

                Document enrichedDocument =
                        Document.builder()
                                .text(
                                        document.getText()
                                )
                                .metadata(
                                        metadata
                                )
                                .build();

                enrichedChunks.add(
                        enrichedDocument
                );
            }

            // -------------------------------------------------
            // Store chunks in Qdrant
            // -------------------------------------------------

            vectorStore.add(
                    enrichedChunks
            );

            // -------------------------------------------------
            // Update chunk count
            // -------------------------------------------------

            savedDocument.setChunkCount(
                    enrichedChunks.size()
            );

            knowledgeDocumentRepository.save(
                    savedDocument
            );

            return enrichedChunks.size();

        } catch (Exception ex) {

            // -------------------------------------------------
            // Roll back registry if Qdrant/PDF processing fails
            // -------------------------------------------------

            knowledgeDocumentRepository.deleteById(
                    savedDocument.getId()
            );

            throw ex;
        }
    }

    // =========================================================
    // 5. LIST DOCUMENTS FOR OWNER
    // =========================================================

    public List<KnowledgeDocument> getMyDocuments(
            String ownerType,
            Long ownerId) {

        if (ownerType == null ||
                ownerType.isBlank()) {

            throw new IllegalArgumentException(
                    "Owner type is required"
            );
        }

        if (ownerId == null) {

            throw new IllegalArgumentException(
                    "Owner ID is required"
            );
        }

        return knowledgeDocumentRepository
                .findByOwnerTypeAndOwnerIdOrderByCreatedAtDesc(
                        ownerType.toUpperCase(),
                        ownerId
                );
    }

    // =========================================================
    // 6. GET ALL DOCUMENTS FOR ADMIN
    // =========================================================

    public List<KnowledgeDocument> getAllDocuments() {

        return knowledgeDocumentRepository
                .findAll()
                .stream()
                .sorted(
                        (a, b) ->
                                b.getCreatedAt()
                                        .compareTo(
                                                a.getCreatedAt()
                                        )
                )
                .toList();
    }

    // =========================================================
    // 7. DELETE DOCUMENT
    // =========================================================

    public void deleteDocument(
            Long documentId,
            String ownerType,
            Long ownerId,
            boolean isAdmin) {

        KnowledgeDocument document =
                knowledgeDocumentRepository
                        .findById(documentId)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Knowledge document not found"
                                )
                        );

        // -----------------------------------------------------
        // Ownership validation
        // -----------------------------------------------------

        if (!isAdmin) {

            boolean ownerMatches =
                    ownerType != null
                            && ownerId != null
                            && ownerType
                            .equalsIgnoreCase(
                                    document.getOwnerType()
                            )
                            && ownerId.equals(
                            document.getOwnerId()
                    );

            if (!ownerMatches) {

                throw new IllegalArgumentException(
                        "You are not authorized to delete this document"
                );
            }
        }

        // -----------------------------------------------------
        // Delete all Qdrant chunks belonging to this document
        // -----------------------------------------------------

        String qdrantFilter =
                "documentId == '" +
                        document.getId() +
                        "'";

        vectorStore.delete(
                qdrantFilter
        );

        // -----------------------------------------------------
        // Delete MySQL registry record
        // -----------------------------------------------------

        knowledgeDocumentRepository.delete(
                document
        );
    }

    // =========================================================
    // 8. REPLACE / UPDATE DOCUMENT
    // =========================================================

    public int replaceDocument(
            Long documentId,
            MultipartFile newFile,
            String category,
            String source,
            String visibility,
            String ownerType,
            Long ownerId,
            boolean isAdmin)
            throws IOException {

        KnowledgeDocument existingDocument =
                knowledgeDocumentRepository
                        .findById(documentId)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Knowledge document not found"
                                )
                        );

        // -----------------------------------------------------
        // Ownership validation
        // -----------------------------------------------------

        if (!isAdmin) {

            boolean ownerMatches =
                    ownerType != null
                            && ownerId != null
                            && ownerType
                            .equalsIgnoreCase(
                                    existingDocument
                                            .getOwnerType()
                            )
                            && ownerId.equals(
                            existingDocument
                                    .getOwnerId()
                    );

            if (!ownerMatches) {

                throw new IllegalArgumentException(
                        "You are not authorized to update this document"
                );
            }
        }

        if (newFile == null ||
                newFile.isEmpty()) {

            throw new IllegalArgumentException(
                    "Replacement PDF is required"
            );
        }

        // -----------------------------------------------------
        // Read new file and calculate hash
        // -----------------------------------------------------

        byte[] newBytes =
                newFile.getBytes();

        String newHash =
                generateSha256(newBytes);

        String newFileName =
                newFile.getOriginalFilename();

        if (newFileName == null ||
                !newFileName
                        .toLowerCase()
                        .endsWith(".pdf")) {

            throw new IllegalArgumentException(
                    "Only PDF files are supported"
            );
        }

        // -----------------------------------------------------
        // If content is unchanged, reject update
        // -----------------------------------------------------

        if (newHash.equals(
                existingDocument.getContentHash())) {

            throw new ConflictException(
                    "The replacement PDF is identical to the existing document"
            );
        }

        // -------------------------------------------------
// Check duplicate against another document
// -------------------------------------------------

        boolean duplicateWithAnotherDocument = false;

        List<KnowledgeDocument> ownerDocuments =
                knowledgeDocumentRepository
                        .findByOwnerTypeAndOwnerIdOrderByCreatedAtDesc(
                                existingDocument.getOwnerType(),
                                existingDocument.getOwnerId()
                        );

        for (KnowledgeDocument document :
                ownerDocuments) {

            if (!document.getId().equals(
                    existingDocument.getId())) {

                if (newHash.equals(
                        document.getContentHash())) {

                    duplicateWithAnotherDocument = true;
                    break;
                }
            }
        }

        if (duplicateWithAnotherDocument) {

            throw new IllegalArgumentException(
                    "This PDF is already uploaded by this owner"
            );
        }

        // -----------------------------------------------------
        // Delete old Qdrant chunks
        // -----------------------------------------------------

        vectorStore.delete(
                "documentId == '" +
                        existingDocument.getId() +
                        "'"
        );

        // -----------------------------------------------------
        // Process new PDF
        // -----------------------------------------------------
        InputStreamResource resource =
                new InputStreamResource(
                        new ByteArrayInputStream(newBytes)
                );

        DocumentReader pdfReader =
                new PagePdfDocumentReader(resource);

        List<Document> documents =
                pdfReader.read();

        if (documents.isEmpty()) {

            throw new IllegalArgumentException(
                    "No readable content found in replacement PDF"
            );
        }

        TokenTextSplitter splitter =
                TokenTextSplitter.builder()
                        .withChunkSize(500)
                        .withMinChunkSizeChars(100)
                        .withMinChunkLengthToEmbed(50)
                        .build();

        List<Document> chunks =
                splitter.transform(
                        documents
                );

        if (chunks.isEmpty()) {

            throw new IllegalArgumentException(
                    "No readable chunks found in replacement PDF"
            );
        }

        String safeCategory =
                category == null || category.isBlank()
                        ? existingDocument.getCategory()
                        : category.trim();

        String safeSource =
                source == null || source.isBlank()
                        ? existingDocument.getSource()
                        : source.trim();

        String safeVisibility =
                normalizeVisibility(
                        visibility == null ||
                                visibility.isBlank()
                                ? existingDocument
                                .getVisibility()
                                : visibility,
                        existingDocument
                                .getOwnerType()
                );

        List<Document> enrichedChunks =
                new ArrayList<>();

        for (Document document :
                chunks) {

            Map<String, Object> metadata =
                    new HashMap<>(
                            document.getMetadata()
                    );

            metadata.put(
                    "documentId",
                    String.valueOf(
                            existingDocument.getId()
                    )
            );

            metadata.put(
                    "title",
                    newFileName
            );

            metadata.put(
                    "fileName",
                    newFileName
            );

            metadata.put(
                    "source",
                    safeSource
            );

            metadata.put(
                    "category",
                    safeCategory
            );

            metadata.put(
                    "ownerType",
                    existingDocument
                            .getOwnerType()
            );

            metadata.put(
                    "visibility",
                    safeVisibility
            );

            metadata.put(
                    "contentHash",
                    newHash
            );

            if (existingDocument.getOwnerId()
                    != null) {

                metadata.put(
                        "ownerId",
                        existingDocument
                                .getOwnerId()
                );
            }

            enrichedChunks.add(
                    Document.builder()
                            .text(
                                    document.getText()
                            )
                            .metadata(
                                    metadata
                            )
                            .build()
            );
        }

        // -----------------------------------------------------
        // Add new chunks
        // -----------------------------------------------------

        vectorStore.add(
                enrichedChunks
        );

        // -----------------------------------------------------
        // Update registry
        // -----------------------------------------------------

        existingDocument.setFileName(
                newFileName
        );

        existingDocument.setContentHash(
                newHash
        );

        existingDocument.setVisibility(
                safeVisibility
        );

        existingDocument.setCategory(
                safeCategory
        );

        existingDocument.setSource(
                safeSource
        );

        existingDocument.setChunkCount(
                enrichedChunks.size()
        );

        knowledgeDocumentRepository.save(
                existingDocument
        );

        return enrichedChunks.size();
    }

    // =========================================================
    // 9. SEARCH RELEVANT KNOWLEDGE
    // =========================================================

    public List<Document> search(
            String query) {

        if (query == null ||
                query.isBlank()) {

            throw new IllegalArgumentException(
                    "Search query is required"
            );
        }

        return vectorStore.similaritySearch(
                SearchRequest.builder()
                        .query(query)
                        .topK(3)
                        .similarityThreshold(0.5)
                        .build()
        );
    }

    // =========================================================
    // 10. SHA-256 HASH
    // =========================================================

    private String generateSha256(
            byte[] data) {

        try {

            MessageDigest digest =
                    MessageDigest.getInstance(
                            "SHA-256"
                    );

            byte[] hash =
                    digest.digest(data);

            return HexFormat.of()
                    .formatHex(hash);

        } catch (Exception ex) {

            throw new IllegalStateException(
                    "Unable to generate document hash",
                    ex
            );
        }
    }
}