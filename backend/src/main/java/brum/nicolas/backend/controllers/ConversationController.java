package brum.nicolas.backend.controllers;

import brum.nicolas.backend.dtos.MessageResponseDto;
import brum.nicolas.backend.services.ConversationService;
import brum.nicolas.backend.dtos.ConversationDTO;
import brum.nicolas.backend.dtos.EditRequestDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RequestMapping("/conversations")
@RestController
@RequiredArgsConstructor
public class ConversationController {

    private final ConversationService conversationService;

    @PostMapping
    public ResponseEntity<ConversationDTO> startConversation(@RequestParam("image") MultipartFile file) {
        ConversationDTO conversation = conversationService.startConversation(file);
        return ResponseEntity.status(HttpStatus.CREATED).body(conversation);
    }

    @PostMapping("/{id}/messages")
    public ResponseEntity<MessageResponseDto> sendMessage(@PathVariable Long id, @RequestBody EditRequestDTO editRequestDTO) {
        var imageBytes = conversationService.editImage(id, editRequestDTO.prompt());
        return ResponseEntity.ok(new MessageResponseDto(imageBytes));
    }
}
