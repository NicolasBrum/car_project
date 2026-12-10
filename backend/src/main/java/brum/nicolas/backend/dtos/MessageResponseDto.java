package brum.nicolas.backend.dtos;

public record MessageResponseDto(
        byte[] image,
        String mediaType
) {
}
