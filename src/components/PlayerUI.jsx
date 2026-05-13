import { usePlayer } from "../context/PlayerContext";

export default function PlayerUI() {
  const { currentSong, isPlaying, togglePlay } = usePlayer();

  if (!currentSong) {
    return (
      <div style={{ color: "white", padding: "20px" }}>
        🎧 No track playing
      </div>
    );
  }

  const isVideo = currentSong.file_url?.includes(".mp4");

  return (
    <div style={{ color: "white", padding: "20px" }}>
      <h2>{currentSong.title}</h2>
      <p>{currentSong.artist}</p>

      {/* 🎬 VIDEO MODE */}
      {isVideo && (
        <div style={{ marginTop: "15px" }}>
          <video
            src={currentSong.file_url}
            controls
            autoPlay={isPlaying}
            style={{
              width: "100%",
              borderRadius: "12px",
              background: "black",
            }}
          />
        </div>
      )}

      {/* 🎧 AUDIO MODE */}
      {!isVideo && (
        <div style={{ marginTop: "15px" }}>
          🎧 Audio playing in background
        </div>
      )}

      {/* ▶️ CONTROL BUTTON */}
      <button onClick={togglePlay} style={{ marginTop: "15px" }}>
        {isPlaying ? "Pause" : "Play"}
      </button>
    </div>
  );
}