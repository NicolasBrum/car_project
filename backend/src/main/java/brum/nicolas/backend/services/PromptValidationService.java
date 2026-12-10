package brum.nicolas.backend.services;

import brum.nicolas.backend.dtos.PromptClassification;
import brum.nicolas.backend.exceptions.PromptOutOfContextException;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class PromptValidationService {

    private final ChatClient chatClient;

    public void ensureVehicleContext(String prompt) {
        PromptClassification classification = chatClient.prompt()
                .user(prompt)
                .call()
                .entity(PromptClassification.class);

        if (classification == null || !classification.vehicleRelated()) {
            throw new PromptOutOfContextException();
        }
    }
}
