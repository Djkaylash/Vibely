import { usePlayer } from "../context/PlayerContext";

export default function ProgressBar() {
  const { currentTime, duration } = usePlayer();

  const percent = duration ? (currentTime / duration) * 100 : 0;

  return (
    <div style={{ width: "100%", marginTop: "8px" }}>
      <div style={{ height: "4px", background: "#333" }}>
        <div
          style={{
            height: "4px",
            width: `${percent}%`,
            background: "#1db954",
            transition: "0.1s",
          }}
        />
      </div>
    </div>
  );
}