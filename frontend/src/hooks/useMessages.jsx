import { useEffect, useState } from "react";
import api from "../scripts/api";

export default function useMessages(preview) {
  const [conversation, setConversation] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    let ignore = false;

    async function startConversation() {
      setIsLoading(true);
      setError(null);
      setMessages([]);
      setStatus("Iniciando conversa...");

      try {
        setStatus("Enviando foto...");
        const previewArray = preview.mediaType.split("/");
        const mediaType = previewArray[previewArray.length - 1];

        const blob = await fetch(preview.photo).then((res) => res.blob());

        const formData = new FormData();
        formData.append("image", blob, "car." + mediaType);

        const data = await api("/conversations", {
          method: "POST",
          body: formData,
        });

        if (!ignore) setConversation(data);
      } catch (err) {
        if (!ignore) setError(err);
      } finally {
        if (!ignore) {
          setIsLoading(false);
          setStatus(null);
        }
      }
    }

    startConversation();

    return () => {
      ignore = true;
    };
  }, [preview]);

  function updateMessage(id, changes) {
    setMessages((prev) =>
      prev.map((message) =>
        message.id === id ? { ...message, ...changes } : message,
      ),
    );
  }

  async function sendMessage(prompt) {
    if (!conversation) return;

    const assistantId = crypto.randomUUID();

    setMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        role: "user",
        type: "text",
        content: prompt,
        status: "done",
      },
      {
        id: assistantId,
        role: "assistant",
        type: "image",
        content: null,
        status: "pending",
      },
    ]);

    try {
      const data = await api(`/conversations/${conversation.id}/messages`, {
        method: "POST",
        body: { prompt },
      });

      updateMessage(assistantId, {
        content: `data:${data.mediaType};base64,${data.image}`,
        status: "done",
      });
    } catch (err) {
      updateMessage(assistantId, {
        type: "text",
        content: `Não foi possível gerar a imagem: ${err.message}`,
        status: "error",
      });
    }
  }

  const isSending = messages.some((message) => message.status === "pending");

  return {
    conversation,
    isLoading,
    error,
    status,
    messages,
    sendMessage,
    isSending,
  };
}
