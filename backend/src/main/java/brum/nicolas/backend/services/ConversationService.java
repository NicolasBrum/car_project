package brum.nicolas.backend.services;

import brum.nicolas.backend.dtos.ConversationDTO;
import brum.nicolas.backend.dtos.MessageResponseDto;
import brum.nicolas.backend.entities.Conversation;
import brum.nicolas.backend.entities.ConversationImage;
import brum.nicolas.backend.entities.Image;
import brum.nicolas.backend.repositories.ConversationImageRepository;
import brum.nicolas.backend.repositories.ConversationRepository;
import brum.nicolas.backend.repositories.ImageRepository;
import io.github.nicolasbrum.core.AiImageEditModel;
import io.github.nicolasbrum.core.AiImageEditPrompt;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.image.ImageOptions;
import org.springframework.ai.image.ImageOptionsBuilder;
import org.springframework.ai.image.ImageResponse;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.Base64;

@Service
@RequiredArgsConstructor
public class ConversationService {

    private final ConversationRepository conversationRepository;
    private final ImageRepository imageRepository;
    private final ConversationImageRepository conversationImageRepository;
    private final AiImageEditModel imageEditModel;

    @Transactional
    public ConversationDTO startConversation(MultipartFile file) {
        Image image = new Image();
        image.setFileName(file.getOriginalFilename());
        image.setContentType(file.getContentType());
        image.setData(readBytes(file));
        image = imageRepository.save(image);

        Conversation conversation = conversationRepository.save(new Conversation());

        conversationImageRepository.save(new ConversationImage(conversation, image));

        return new ConversationDTO(conversation.getId());
    }

    public MessageResponseDto editImage(Long id, String prompt){
        Image image = conversationImageRepository.findCurrentImage(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"conversa não encontrada"));

        String filename = image.getFileName() != null ? image.getFileName() : "image.png";
        MediaType mediaType = MediaType.parseMediaType(image.getContentType());

        ImageOptions imageOptions = ImageOptionsBuilder.builder()
                .model("gpt-image-2")
                .n(1)
                .build();

        ByteArrayResource resource = new ByteArrayResource(image.getData()) {
            @Override
            public String getFilename() {
                return filename;
            }
        };

        AiImageEditPrompt imageEditPrompt = AiImageEditPrompt.builder()
                .resource(resource)
                .mediaType(mediaType)
                .instruction(prompt)
                .imageOptions(imageOptions)
                .build();

        var generation = imageEditModel.call(imageEditPrompt);

        if(generation.getResult() == null && generation.getResult().getOutput().getB64Json() == null){
            throw new RuntimeException("teste");
        }
        var imageBytes = Base64.getDecoder().decode(generation.getResult().getOutput().getB64Json());
        return new MessageResponseDto(imageBytes, mediaType.toString());
    }


    private byte[] readBytes(MultipartFile file) {
        try {
            return file.getBytes();
        } catch (IOException e) {
            throw new UncheckedIOException("Falha ao ler o arquivo enviado", e);
        }
    }
}
