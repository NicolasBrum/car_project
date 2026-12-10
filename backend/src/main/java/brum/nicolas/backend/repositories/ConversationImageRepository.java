package brum.nicolas.backend.repositories;

import brum.nicolas.backend.entities.ConversationImage;
import brum.nicolas.backend.entities.Image;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ConversationImageRepository extends JpaRepository<ConversationImage, Long> {

    // A imagem atual é a última vinculada à conversa (maior id)
    @Query("""
        SELECT ci.image FROM ConversationImage ci
        WHERE ci.conversation.id = :conversationId
        ORDER BY ci.id DESC
        LIMIT 1
    """)
    Optional<Image> findCurrentImage(Long conversationId);
}
