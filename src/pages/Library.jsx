import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { usePlayer } from "../context/PlayerContext";

export default function Library() {
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🎧 GLOBAL PLAYER ENGINE
  const {
    playSong,
    togglePlay,
    activeSongId,
    isPlaying,
  } = usePlayer();

  // 🎧 FETCH SONGS
  const fetchSongs = useCallback(async () => {
    const { data, error } = await supabase
      .from("songs")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.log(error);
      alert("Failed to load songs");
      setLoading(false);
      return;
    }

    setSongs(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchSongs();
  }, [fetchSongs]);

  // 🎧 GLOBAL PLAY LOGIC
  const handlePlay = (song) => {
    const isActive = activeSongId === song.id;

    // SAME SONG → TOGGLE PLAY/PAUSE
    if (isActive) {
      togglePlay();
      return;
    }

    // NEW SONG
    playSong(song, songs);
  };

  if (loading) {
    return (
      <div style={{ color: "white", padding: 20 }}>
        Loading Library...
      </div>
    );
  }

  return (
    <div style={{ padding: 20, color: "white" }}>
      <h1>🎧 Vibely Library</h1>

      {songs.length === 0 ? (
        <p>No songs uploaded yet.</p>
      ) : (
        <div style={{ marginTop: 20 }}>
          {songs.map((song) => {
            const isActive = activeSongId === song.id;

            return (
              <div
                key={song.id}
                style={{
                  background: isActive
                    ? "#222"
                    : "#1a1a1a",

                  border: isActive
                    ? "1px solid #1db954"
                    : "1px solid transparent",

                  padding: 15,
                  marginBottom: 10,
                  borderRadius: 10,

                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",

                  transition: "0.2s",
                }}
              >
                {/* 🎵 SONG INFO */}
                <div>
                  <h3 style={{ margin: 0 }}>
                    {song.title}
                  </h3>

                  <p
                    style={{
                      opacity: 0.7,
                      fontSize: 12,
                      marginTop: 4,
                    }}
                  >
                    {song.artist || "Unknown Artist"}
                  </p>

                  {/* 🔥 NOW PLAYING */}
                  {isActive && (
                    <div
                      style={{
                        color: "#1db954",
                        fontSize: 11,
                        marginTop: 5,
                        fontWeight: "bold",
                      }}
                    >
                      {isPlaying
                        ? "🎵 NOW PLAYING"
                        : "⏸ PAUSED"}
                    </div>
                  )}
                </div>

                {/* 🎛 PLAY BUTTON */}
                <button
                  onClick={() => handlePlay(song)}
                  style={{
                    background: isActive
                      ? "#ffcc00"
                      : "#1db954",

                    border: "none",
                    padding: "10px 14px",
                    cursor: "pointer",
                    fontWeight: "bold",
                    borderRadius: "8px",
                    color: "black",
                    minWidth: "90px",
                  }}
                >
                  {isActive && isPlaying
                    ? "⏸ Pause"
                    : "▶ Play"}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
