import { useRef } from "react";
import { usePlayer } from "../context/PlayerContext";

export default function VideoStage() {
  const {
    currentSong,
    isPlaying,
    togglePlay,
    nextSong,
    prevSong,
    handleEnded,
  } = usePlayer();

  const touchStartY = useRef(0);

  if (!currentSong?.file_url?.includes(".mp4")) return null;

  // 📱 swipe start
  const handleTouchStart = (e) => {
    touchStartY.current = e.touches[0].clientY;
  };

  // 📱 swipe end
  const handleTouchEnd = (e) => {
    const endY = e.changedTouches[0].clientY;
    const diff = touchStartY.current - endY;

    // swipe up → next video
    if (diff > 60) {
      nextSong();
    }

    // swipe down → previous video
    if (diff < -60) {
      prevSong();
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        background: "black",
        zIndex: 999,
      }}
      onClick={togglePlay}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <video
        src={currentSong.file_url}
        autoPlay={isPlaying}
        playsInline
        onEnded={handleEnded}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
    </div>
  );
}