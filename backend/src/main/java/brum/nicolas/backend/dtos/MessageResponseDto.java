package brum.nicolas.backend.dtos;

import org.springframework.http.MediaType;

public record MessageResponseDto(
        byte[] image,
        String mediaType
) {
}
