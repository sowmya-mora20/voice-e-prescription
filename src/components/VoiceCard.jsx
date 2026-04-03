export default function VoiceCard() {
  const startVoice = () => {
    const recognition = new window.webkitSpeechRecognition();

    recognition.onresult = (event) => {
      const text = event.results[0][0].transcript;
      alert(text);
    };

    recognition.start();
  };

  return (
    <div className="bg-white p-4 rounded-xl shadow">
      <h2 className="font-semibold mb-2">Live Voice Input</h2>

      <button
        onClick={startVoice}
        className="bg-green-800 text-white px-4 py-2 rounded-lg"
      >
        Start Speaking
      </button>
    </div>
  );
}