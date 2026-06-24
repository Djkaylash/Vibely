import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { usePlayer } from "../context/PlayerContext";

export default function Home() {
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🎧 GLOBAL PLAYER ENGINE
  const {
    playSong,
    togglePlay,
    activeSongId,
    isPlaying,
  } = usePlayer();

  // 🔥 LOAD TRENDING SONGS
  const fetchTrendingSongs = useCallback(async () => {
    const { data, error } = await supabase
      .from("songs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20);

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
    fetchTrendingSongs();
  }, [fetchTrendingSongs]);

  // 🎧 GLOBAL PLAY ENGINE
  const handlePlay = (song) => {
    const isActive = activeSongId === song.id;

    // SAME SONG = TOGGLE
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
        Loading Vibely...
      </div>
    );
  }

  return (
    <div
      style={{
        padding: 20,
        color: "white",
      }}
    >
      {/* 🔥 HERO */}
      <div
        style={{
          marginBottom: 30,
        }}
      >
        <h1
          style={{
            fontSize: "32px",
            marginBottom: "10px",
          }}
        >
          🎧 Vibely Charts
        </h1>

        <p
          style={{
            opacity: 0.7,
          }}
        >
          Trending music from Vibely artists
        </p>
      </div>

      {/* 🔥 TRENDING SONGS */}
      <div>
        <h2
          style={{
            marginBottom: 20,
          }}
        >
          🔥 Trending Now
        </h2>

        {songs.map((song, index) => {
          const isActive = activeSongId === song.id;

          return (
            <div
              key={song.id}
              style={{
                background: isActive
                  ? "#222"
                  : "#161616",

                border: isActive
                  ? "1px solid #1db954"
                  : "1px solid transparent",

                borderRadius: 12,
                padding: 15,
                marginBottom: 12,

                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",

                transition: "0.2s",
              }}
            >
              {/* 🎵 LEFT */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 15,
                }}
              >
                {/* RANK */}
                <div
                  style={{
                    fontSize: 20,
                    fontWeight: "bold",
                    opacity: 0.5,
                    width: 35,
                  }}
                >
                  #{index + 1}
                </div>

                {/* INFO */}
                <div>
                  <div
                    style={{
                      fontWeight: "bold",
                    }}
                  >
                    {song.title}
                  </div>

                  <div
                    style={{
                      fontSize: 12,
                      opacity: 0.7,
                      marginTop: 3,
                    }}
                  >
                    {song.artist || "Unknown Artist"}
                  </div>

                  {/* 🔥 ACTIVE STATE */}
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
              </div>

              {/* 🎛 CONTROLS */}
              <button
                onClick={() => handlePlay(song)}
                style={{
                  background: isActive
                    ? "#ffcc00"
                    : "#1db954",

                  color: "black",
                  border: "none",
                  padding: "10px 16px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: "bold",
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
    </div>
  );
}
