export default function AudioPlayer() {
  return (
    <div
      style={{
        marginTop: "30px",
        padding: "20px",
        background: "#1a1a1a",
        borderRadius: "10px",
      }}
    >
      <h2>🎵 Vibely Player</h2>

      <audio controls style={{ width: "100%", marginTop: "15px" }}>
        <source
          src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
          type="audio/mp3"
        />
        Your browser does not support audio.
      </audio>
    </div>
  );
}