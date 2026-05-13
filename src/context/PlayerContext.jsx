import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
} from "react";

const PlayerContext = createContext();

export function PlayerProvider({ children }) {
  const audioRef = useRef(new Audio());

  // 🎧 CORE STATE (GLOBAL DJ ENGINE)
  const [playlist, setPlaylist] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // 🔥 NEW: ACTIVE SONG TRACKING (GLOBAL SYNC FIX)
  const [activeSongId, setActiveSongId] = useState(null);

  const currentSong = playlist[currentIndex] || null;

  // 🎧 LOAD + PLAY SONG (MAIN ENTRY)
  const playSong = (song, list = []) => {
    if (!song?.file_url) return;

    const audio = audioRef.current;

    const newList =
      Array.isArray(list) && list.length ? list : [song];

    const index = newList.findIndex((s) => s.id === song.id);

    setPlaylist(newList);
    setCurrentIndex(index >= 0 ? index : 0);

    // 🔥 GLOBAL SYNC FIX
    setActiveSongId(song.id);

    setCurrentSong(song);

    audio.src = song.file_url;
    audio.load();

    audio.play().catch(() => {});

    setIsPlaying(true);
  };

  // ▶️ GLOBAL PLAY/PAUSE (FIXED SYNC)
  const togglePlay = () => {
    const audio = audioRef.current;

    if (!currentSong?.file_url) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  // ⏭ NEXT SONG
  const nextSong = () => {
    if (!playlist.length) return;

    const next =
      currentIndex < playlist.length - 1 ? currentIndex + 1 : 0;

    const song = playlist[next];

    playSong(song, playlist);
  };

  // ⏮ PREVIOUS SONG
  const prevSong = () => {
    if (!playlist.length) return;

    const prev =
      currentIndex > 0 ? currentIndex - 1 : playlist.length - 1;

    const song = playlist[prev];

    playSong(song, playlist);
  };

  // 🔁 AUDIO SYNC ENGINE
  useEffect(() => {
    const audio = audioRef.current;

    if (!currentSong?.file_url) return;

    audio.src = currentSong.file_url;

    if (isPlaying) {
      audio.play().catch(() => {});
    }

    const update = () => {
      setCurrentTime(audio.currentTime || 0);
      setDuration(audio.duration || 0);
    };

    const onEnd = () => nextSong();

    audio.addEventListener("timeupdate", update);
    audio.addEventListener("loadedmetadata", update);
    audio.addEventListener("ended", onEnd);

    return () => {
      audio.removeEventListener("timeupdate", update);
      audio.removeEventListener("loadedmetadata", update);
      audio.removeEventListener("ended", onEnd);
    };
  }, [currentSong, isPlaying]);

  return (
    <PlayerContext.Provider
      value={{
        // 🎧 CORE ENGINE
        currentSong,
        playlist,
        currentIndex,
        isPlaying,

        playSong,
        togglePlay,
        nextSong,
        prevSong,

        // ⏱ TIME
        currentTime,
        duration,

        // 🔥 GLOBAL SYNC FIX (IMPORTANT)
        activeSongId,

        // 🎧 AUDIO ENGINE
        audioRef,
      }}
    >
      {children}

      {/* 🎧 SINGLE GLOBAL AUDIO ENGINE */}
      <audio ref={audioRef} />
    </PlayerContext.Provider>
  );
}

export const usePlayer = () => useContext(PlayerContext);