import "./Chat.css";
import { useEffect } from "react";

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

export default function Chat({ originalPhoto }) {
  useEffect(() => {}, []);

  return (
    <section className="chat" aria-label="Bate-papo com a IA">
      <div className="chat__messages" />

      <form className="chat__form">
        <input
          type="text"
          placeholder="Digite sua mensagem..."
          className="chat__input"
        />
        <button type="submit" className="chat__button">
          Enviar
        </button>
      </form>

      <aside className="chat__aside" aria-label="Descrição do carro">
        <CarInfo preview={originalPhoto} />
      </aside>
    </section>
  );
}
