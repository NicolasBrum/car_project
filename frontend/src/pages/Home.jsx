import { useState } from "react";
import "./Home.css";
import Chat from "./Chat";
import keycloak from "../scripts/keycloak";

function handleFileChange(event, setPreview) {
  const file = event.target.files?.[0];
  if (file) {
    const mediaType = file.name.split(".");

    setPreview((value) => ({
      ...value,
      photo: URL.createObjectURL(file),
      mediaType: mediaType[mediaType.length - 1],
    }));
  }
}

function CarForm({ preview, setPreview, handleSubmitForm, formFeedback }) {
  return (
    <section className="car" aria-labelledby="car-title">
      <div className="car__hero">
        <header className="car__hero-header">
          <h1 className="car__hero-title">
            Faça upload da foto do seu veículo
          </h1>
          <p className="car__hero-subtitle">
            Envie uma imagem JPG ou PNG para gerar a descrição do carro.
          </p>
        </header>

        <figure className="car__figure">
          <img src={preview.photo} alt="Foto do carro" className="car__image" />
        </figure>

        <form
          className="car__upload"
          encType="multipart/form-data"
          onSubmit={handleSubmitForm}
        >
          <input
            type="file"
            accept="image/jpeg, image/png"
            className="car__file"
            onChange={(e) => handleFileChange(e, setPreview)}
          />
          <input type="submit" value="Enviar" className="car__submit" />
        </form>
        {formFeedback.message && <p>{formFeedback.message}</p>}
      </div>
    </section>
  );
}

function Sidebar() {
  const user = keycloak.tokenParsed;

  return (
    <aside className="sidebar">
      <nav aria-label="Navegação principal">
        <ul className="sidebar__list">
          <li>
            <a href="#" className="sidebar__link is-active" aria-current="page">
              Chat
            </a>
          </li>
        </ul>
      </nav>
      <div className="sidebar__user">
        <span className="sidebar__name">{user.name ?? user.preferred_username}</span>
        <span className="sidebar_email">{user.email}</span>
        {/* leva para a página de conta do Keycloak; ao voltar, o app recarrega e o token já vem com os dados novos */}
        <button
          type="button"
          className="sidebar__profile"
          onClick={() => keycloak.accountManagement()}
        >
          Editar perfil
        </button>
      </div>
    </aside>
  );
}

export default function Home() {
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState({
    photo: "https://placehold.co/600x400?text=Foto+do+carro",
    mediaType: null,
  });
  const [formFeedback, setFormFeedback] = useState({ message: "" });

  function handleSubmitForm(event) {
    event.preventDefault();
    if (preview.photo === "https://placehold.co/600x400?text=Foto+do+carro") {
      setFormFeedback({ message: "Nenhuma foto foi selecionada!" });
      return;
    }

    setIsUploading(true);
  }

  return (
    <div className="home">
      <Sidebar />
      <main className="content">
        {isUploading ? (
          <Chat preview={preview} />
        ) : (
          <CarForm
            preview={preview}
            setPreview={setPreview}
            handleSubmitForm={handleSubmitForm}
            formFeedback={formFeedback}
          />
        )}
      </main>
    </div>
  );
}
