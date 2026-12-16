import { useSpeechStatus } from "../hooks/useSpeech.js";
import { retrySpeech } from "../speech.js";

export default function SpeechNotice() {
  const { message, blocked } = useSpeechStatus();
  if (!message) return null;
  return (
    <div className="speech-notice" role="status">
      <span>{message}</span>
      <button className="link-btn" type="button" onClick={retrySpeech}>
        {blocked ? "Activar audio" : "Reintentar voz"}
      </button>
    </div>
  );
}
