package brum.nicolas.backend.exceptions;

/**
 * Lançada quando o modelo de imagem não devolve uma imagem utilizável.
 */
public class ImageGenerationException extends RuntimeException {

    public ImageGenerationException(String message) {
        super(message);
    }
}
