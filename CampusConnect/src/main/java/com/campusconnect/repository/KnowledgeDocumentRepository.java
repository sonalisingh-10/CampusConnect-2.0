package com.campusconnect.repository;

import com.campusconnect.entity.KnowledgeDocument;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface KnowledgeDocumentRepository
        extends JpaRepository<KnowledgeDocument, Long> {

    Optional<KnowledgeDocument>
    findByContentHashAndOwnerTypeAndOwnerId(
            String contentHash,
            String ownerType,
            Long ownerId
    );

    List<KnowledgeDocument>
    findByOwnerTypeAndOwnerIdOrderByCreatedAtDesc(
            String ownerType,
            Long ownerId
    );

    Optional<KnowledgeDocument>
    findByIdAndOwnerTypeAndOwnerId(
            Long id,
            String ownerType,
            Long ownerId
    );
}