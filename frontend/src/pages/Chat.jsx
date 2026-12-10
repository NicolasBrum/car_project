import { useEffect, useRef, useState } from "react";
import useMessages from "../hooks/useMessages";
import "./Chat.css";

function CarInfo({ preview }) {
  return (
    <article className="car__info">
      <figure className="preview">
        <img src={preview} alt="car" />
      </figure>
      <h2 id="car-title n   ">Imagem base</h2>
    </article>
  );
}

export default function Chat({ preview }) {
  const {
    conversation,
    isLoading,
    error,
    status,
    messages,
    sendMessage,
    isSending,
  } = useMessages(preview);
  const isDisabled = isLoading || isSending || !conversation;
  const [prompt, setPrompt] = useState("");
  const messagesRef = useRef(null);

  function scrollToBottom() {
    const container = messagesRef.current;
    if (!container) return;
    container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
  }

  useEffect(scrollToBottom, [messages]);

  function handleFormSubmit(event) {
    event.preventDefault();

    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt || isDisabled) return;

    setPrompt("");
    sendMessage(trimmedPrompt);
  }

  return (
    <section className="chat" aria-label="Bate-papo com a IA">
      <div className="chat__messages" aria-live="polite" ref={messagesRef}>
        {status && <p className="chat__status">{status}</p>}
        {!status && !error && messages.length === 0 && (
          <p className="chat__status">Aguardando pedido de modificação</p>
        )}
        {error && (
          <p className="chat__status chat__status--error" role="alert">
            Não foi possível iniciar a conversa: {error.message}
          </p>
        )}

        <ul className="chat__list">
          {messages.map((message) => (
            <li
              key={message.id}
              className={`chat__message chat__message--${message.role} chat__message--${message.status}`}
            >
              {message.status === "pending" && (
                <p className="chat__status">Gerando imagem...</p>
              )}
              {message.status !== "pending" && message.type === "text" && (
                <p>{message.content}</p>
              )}
              {message.status === "done" && message.type === "image" && (
                <img
                  className="chat__image"
                  src={message.content}
                  alt="Carro editado pela IA"
                  onLoad={scrollToBottom}
                />
              )}
            </li>
          ))}
        </ul>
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
