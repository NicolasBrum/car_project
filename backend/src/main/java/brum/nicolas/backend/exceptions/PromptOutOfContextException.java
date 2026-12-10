package brum.nicolas.backend.exceptions;

/**
 * Lançada quando o prompt do usuário não é um pedido de edição automotiva.
 */
public class PromptOutOfContextException extends RuntimeException {

    public PromptOutOfContextException() {
        super("Pedido fora do contexto. Envie apenas pedidos de edição do veículo.");
    }
}
