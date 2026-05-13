import { usePlayer } from "../context/PlayerContext";

export default function MiniPlayer() {
  const {
    currentSong,
    isPlaying,
    togglePlay,
    nextSong,
    prevSong,
    currentTime,
    duration,
    audioRef,
  } = usePlayer();

  // 🚫 HIDE IF NO SONG
  if (!currentSong) return null;

  const isVideo = currentSong.file_url?.includes(".mp4");

  // 🎚 SAFE PROGRESS (prevents NaN bugs)
  const progress =
    duration && isFinite(duration)
      ? (currentTime / duration) * 100
      : 0;

  // 🎧 SEEK SYSTEM (SAFE + SYNCED)
  const handleSeek = (e) => {
    const percent = Number(e.target.value);

    const audio = audioRef?.current;
    if (!audio || !duration) return;

    const time = (percent / 100) * duration;
    audio.currentTime = time;
  };

  // ⏱ FORMAT TIME
  const formatTime = (time) => {
    if (!time || isNaN(time)) return "0:00";

    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);

    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,

        background: "#0f0f0f",
        color: "white",

        padding: "6px 12px",

        borderTop: "1px solid #222",

        zIndex: 9999,

        backdropFilter: "blur(12px)",
      }}
    >
      {/* 🎚 PROGRESS BAR */}
      {!isVideo && (
        <input
          type="range"
          min="0"
          max="100"
          value={progress || 0}
          onChange={handleSeek}
          style={{
            width: "100%",
            marginBottom: "8px",
            cursor: "pointer",
            accentColor: "#1db954",
          }}
        />
      )}

      {/* 🎵 SONG INFO */}
      <div
        style={{
          textAlign: "center",
          marginBottom: "8px",
        }}
      >
        <div
          style={{
            fontWeight: "bold",
            fontSize: "14px",
          }}
        >
          {currentSong.title}
        </div>

        <div
          style={{
            fontSize: "11px",
            opacity: 0.7,
            marginTop: "2px",
          }}
        >
          {currentSong.artist || "Unknown Artist"}
        </div>
      </div>

      {/* 🎛 CENTERED CONTROLS (FIXED SYNC FEEL) */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: "18px",
          marginBottom: "6px",
        }}
      >
        {/* ⏮ PREV */}
        <button
          onClick={prevSong}
          style={{
            background: "transparent",
            border: "none",
            color: "white",
            fontSize: "22px",
            cursor: "pointer",
          }}
        >
          ⏮
        </button>

        {/* ▶️ MAIN PLAY BUTTON */}
        <button
          onClick={togglePlay}
          style={{
            width: "56px",
            height: "56px",

            borderRadius: "50%",

            border: "none",

            background: "#1db954",

            color: "black",

            fontSize: "24px",
            fontWeight: "bold",

            cursor: "pointer",

            boxShadow: "0 0 14px rgba(29,185,84,0.35)",
          }}
        >
          {isPlaying ? "⏸" : "▶"}
        </button>

        {/* ⏭ NEXT */}
        <button
          onClick={nextSong}
          style={{
            background: "transparent",
            border: "none",
            color: "white",
            fontSize: "22px",
            cursor: "pointer",
          }}
        >
          ⏭
        </button>
      </div>

      {/* ⏱ TIME */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: "10px",
          opacity: 0.6,
        }}
      >
        <span>{formatTime(currentTime)}</span>
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  );
}