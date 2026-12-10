import { useState } from "react";
import useMessages from "../hooks/useMessages";
import "./Chat.css";

function CarInfo({ preview }) {
  return (
    <article className="car__info">
      <figure className="preview">
        <img src={preview} alt="car" />
      </figure>
      <h2 id="car-title">Descrição do carro</h2>
      <dl className="car__details">
        <div>
          <dt>Marca</dt>
          <dd>Marca exemplo</dd>
        </div>
        <div>
          <dt>Modelo</dt>
          <dd>Modelo exemplo</dd>
        </div>
        <div>
          <dt>Cor</dt>
          <dd>Cor exemplo</dd>
        </div>
        <div>
          <dt>Cor das rodas</dt>
          <dd>Cor exemplo</dd>
        </div>
      </dl>
      <p className="car__description">
        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Descrição do
        carro aqui.
      </p>
    </article>
  );
}

export default function Chat({ preview }) {
  const { conversation, isLoading, error, status, sendMessage, isSending } =
    useMessages(preview);
  const isDisabled = isLoading || isSending || !conversation;
  const [prompt, setPrompt] = useState("");
  const [sendError, setSendError] = useState(null);

  async function handleFormSubmit(event) {
    event.preventDefault();

    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt || isDisabled) return;

    setSendError(null);

    try {
      const data = await sendMessage(trimmedPrompt);
      const imageUrl = `data:${data.mediaType};base64,${data.image}`;
      setPrompt("");
    } catch (err) {
      setSendError(err);
    }
  }

  return (
    <section className="chat" aria-label="Bate-papo com a IA">
      <div className="chat__messages" aria-live="polite">
        <p className="chat__status">
          {status ? status : "Aguardando pedido de modificação"}
        </p>
        {error && (
          <p className="chat__status chat__status--error" role="alert">
            Não foi possível iniciar a conversa: {error.message}
          </p>
        )}
        {sendError && (
          <p className="chat__status chat__status--error" role="alert">
            Não foi possível enviar a mensagem: {sendError.message}
          </p>
        )}
      </div>
      <form
        className="chat__form"
        aria-busy={isLoading || isSending}
        onSubmit={handleFormSubmit}
      >
        <input
          type="text"
          placeholder="Digite sua mensagem..."
          className="chat__input"
          disabled={isDisabled}
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
        />

        <button type="submit" className="chat__button" disabled={isDisabled}>
          Enviar
        </button>
      </form>

      <aside className="chat__aside" aria-label="Descrição do carro">
        <CarInfo preview={preview.photo} />
      </aside>
    </section>
  );
}
