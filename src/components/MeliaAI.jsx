import { useState, useEffect, useRef } from 'react';

import {
  X,
  Send,
  Clapperboard,
  Rocket,
  Heart,
  Popcorn,
  RotateCcw
} from 'lucide-react';

import meliaAIIcon from '../assets/meliaAI.png';
import './MeliaAI.css';

const suggestions = [
  {
    icon: Clapperboard,
    text: 'Bu akşam ne izlesem?'
  },
  {
    icon: Rocket,
    text: 'Bilim kurgu filmi öner.'
  },
  {
    icon: Heart,
    text: 'Romantik film öner.'
  },
  {
    icon: Popcorn,
    text: 'Interstellar benzeri filmler bul.'
  }
];

function MeliaAI({ isOpen, onClose }) {

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [isThinking, setIsThinking] = useState(false);
  const [error, setError] = useState('');

  const messagesRef = useRef(null);
  const requestRef = useRef(null);

  // Yeni mesaj geldiğinde sohbeti aşağı kaydır
  useEffect(() => {
    if (isOpen && messagesRef.current) {
      messagesRef.current.scrollTo({
        top: messages.length
          ? messagesRef.current.scrollHeight
          : 0,
        behavior: 'smooth'
      });
    }
  }, [messages, isThinking, isOpen, error]);

  // Escape tuşuyla kapatma
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  // Bileşen kaldırıldığında isteği iptal et
  useEffect(() => {
    return () => {
      requestRef.current?.abort();
    };
  }, []);

  // Gemini API üzerinden mesaj gönderme
  async function sendMessage(text) {

    const message = text.trim();

    if (!message || requestRef.current) return;

    const controller = new AbortController();

    requestRef.current = controller;

    const updatedMessages = [
      ...messages,
      {
        role: 'user',
        text: message
      }
    ];

    setMessages(updatedMessages);
    setInput('');
    setError('');
    setIsThinking(true);

    try {

      const response = await fetch('/api/melia', {

        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({
          messages: updatedMessages.slice(-11)
        }),

        signal: controller.signal

      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || 'Melia AI cevap veremedi.'
        );
      }

      if (!data.reply) {
        throw new Error('Melia AI boş yanıt gönderdi.');
      }

      if (!controller.signal.aborted) {

        setMessages(previous => [
          ...previous,
          {
            role: 'assistant',
            text: data.reply
          }
        ]);

      }

    } catch (err) {

      if (controller.signal.aborted) return;

      setMessages(messages);
      setInput(message);

      setError(
        err.message || 'Melia AI ile bağlantı kurulamadı.'
      );

    } finally {

      if (requestRef.current === controller) {
        requestRef.current = null;
        setIsThinking(false);
      }

    }
  }

  // Form gönderme
  function handleSubmit(event) {
    event.preventDefault();
    sendMessage(input);
  }

  // Yeni sohbet başlatma
  function resetChat() {

    requestRef.current?.abort();
    requestRef.current = null;

    setMessages([]);
    setInput('');
    setError('');
    setIsThinking(false);

  }

  if (!isOpen) return null;

  return (
    <section
      className="melia-panel"
      aria-label="Melia AI sohbet asistanı"
    >

      {/* Sohbet başlığı */}
      <header className="melia-header">

        <img
          src={meliaAIIcon}
          alt=""
          className="melia-header-logo"
        />

        <div className="melia-header-info">

          <h2>
            Melia<span>AI</span>
          </h2>

          <p>Sinema asistanın</p>

        </div>

        {/* Yeni sohbet */}
        <button
          type="button"
          className="melia-icon-button"
          onClick={resetChat}
          title="Yeni sohbet"
          aria-label="Yeni sohbet"
        >
          <RotateCcw size={18} />
        </button>

        {/* Kapatma butonu */}
        <button
          type="button"
          className="melia-icon-button"
          onClick={onClose}
          aria-label="Sohbeti kapat"
        >
          <X size={22} strokeWidth={1.5} />
        </button>

      </header>

      {/* Sohbet içerikleri */}
      <div
        className="melia-messages"
        ref={messagesRef}
      >

        {messages.length === 0 ? (

          <div className="melia-welcome">

            {/* Hareketli robot */}
            <div className="melia-title-row">

              <img
                src={meliaAIIcon}
                alt="Melia AI robot"
                className="melia-inline-robot"
              />

              <h2>Bu akşam ne izliyoruz?</h2>

            </div>

            <p>
              Film dünyasını birlikte keşfedelim.
              Sana uygun filmleri bulmak için buradayım.
            </p>

            {/* Hazır soru önerileri */}
            <div className="melia-suggestions">

              {suggestions.map(({ icon: Icon, text }) => (

                <button
                  key={text}
                  type="button"
                  className="melia-suggestion"
                  disabled={isThinking}
                  onClick={() => sendMessage(text)}
                >

                  <Icon size={19} />

                  <span>{text}</span>

                </button>

              ))}

            </div>

          </div>

        ) : (

          <div
            className="melia-chat"
            aria-live="polite"
          >

            {messages.map((message, index) => (

              <div
                key={index}
                className={`melia-message ${message.role}`}
              >

                {message.role === 'assistant' && (

                  <img
                    src={meliaAIIcon}
                    alt="Melia AI"
                    className="melia-message-logo"
                  />

                )}

                <div className="melia-message-text">
                  {message.role === 'assistant'
                    ? message.text.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
                        part.startsWith('**') && part.endsWith('**') ? (
                            <strong key={index} className="melia-film-name">
                            {part.slice(2, -2)}
                            </strong>
                        ) : (
                            part
                        )
                        )
                    : message.text}
                </div>

              </div>

            ))}

            {/* Yapay zekâ düşünme animasyonu */}
            {isThinking && (

              <div
                className="melia-message assistant"
                role="status"
              >

                <img
                  src={meliaAIIcon}
                  alt="Melia AI"
                  className="melia-message-logo melia-thinking-robot"
                />

                <div className="melia-thinking">

                  <span className="melia-thinking-label">
                    Melia AI düşünüyor
                  </span>

                  <div
                    className="melia-thinking-dots"
                    aria-hidden="true"
                  >
                    <span />
                    <span />
                    <span />
                  </div>

                </div>

              </div>

            )}

          </div>

        )}

        {/* API hata mesajları */}
        {error && (
          <div className="melia-error" role="alert">
            {error}
          </div>
        )}

      </div>

      {/* Mesaj yazma alanı */}
      <div className="melia-bottom">

        <form
          className="melia-input-box"
          onSubmit={handleSubmit}
        >

          <input
            type="text"
            placeholder={
              isThinking
                ? 'Melia AI cevap hazırlıyor...'
                : "Melia AI'a bir şey sor..."
            }
            aria-label="Mesaj yaz"
            value={input}
            maxLength={3000}
            disabled={isThinking}
            onChange={event =>
              setInput(event.target.value)
            }
          />

          <button
            type="submit"
            className="melia-send"
            disabled={!input.trim() || isThinking}
            aria-label="Mesaj gönder"
          >
            <Send size={19} />
          </button>

        </form>

        <p className="melia-disclaimer">
          Melia AI hata yapabilir. Gemini ile desteklenmektedir.
        </p>

      </div>

    </section>
  );
}

export default MeliaAI;