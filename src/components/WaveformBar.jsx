import { usePlayer } from "../context/PlayerContext";

export default function WaveformBar() {
  const { currentTime, duration, audioRef } = usePlayer();

  const progress = duration ? (currentTime / duration) * 100 : 0;

  const handleSeek = (e) => {
    const percent = e.target.value;
    const time = (percent / 100) * duration;

    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  return (
    <div style={{ padding: "10px", color: "white" }}>
      <input
        type="range"
        min="0"
        max="100"
        value={progress || 0}
        onChange={handleSeek}
        style={{ width: "100%" }}
      />

      <div style={{ fontSize: "12px", marginTop: "5px" }}>
        {Math.floor(currentTime)}s / {Math.floor(duration)}s
      </div>
    </div>
  );
}