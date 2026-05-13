import { supabase } from "./lib/supabase";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { useEffect, useState } from "react";

import Login from "./pages/Login";
import Home from "./pages/Home";
import Library from "./pages/Library";
import Upload from "./pages/Upload";
import Profile from "./pages/Profile";
import Terms from "./pages/Terms";
import DebugProfiles from "./pages/DebugProfiles";
import AdminDashboard from "./pages/AdminDashboard";

import MiniPlayer from "./components/MiniPlayer";
import VideoStage from "./components/VideoStage";

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // 🔐 AUTH SYSTEM
  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser();

      // ⚠️ IMPORTANT: fetch profile role too (FIX FOR YOUR ISSUE)
      if (data?.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .single();

        setUser({
          ...data.user,
          role: profile?.role || "listener",
        });
      } else {
        setUser(null);
      }

      setLoading(false);
    };

    getUser();

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", session.user.id)
            .single();

          setUser({
            ...session.user,
            role: profile?.role || "listener",
          });
        } else {
          setUser(null);
        }
      }
    );

    return () => {
      listener?.subscription?.unsubscribe();
    };
  }, []);

  // 🚪 LOGOUT
  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    alert("Logged out 🎧");
  };

  // ⏳ LOADING SCREEN
  if (loading) {
    return (
      <div style={{ color: "white", padding: 20 }}>
        Loading Vibely...
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div
        style={{
          background: "#0d0d0d",
          minHeight: "100vh",
          color: "white",
          paddingBottom: "140px",
        }}
      >
        {/* 🧭 NAVBAR */}
        <nav
          style={{
            padding: "15px",
            borderBottom: "1px solid #333",
            display: "flex",
            alignItems: "center",
          }}
        >
          <h2 style={{ marginRight: "20px" }}>🎧 Vibely</h2>

          <Link to="/" style={{ color: "white", marginRight: "10px" }}>
            Home
          </Link>

          {/* 👇 ONLY ARTISTS + ADMINS SEE LIBRARY */}
          {user?.role !== "listener" && (
            <Link to="/library" style={{ color: "white", marginRight: "10px" }}>
              Library
            </Link>
          )}

          <Link to="/profile" style={{ color: "white", marginRight: "10px" }}>
            Profile
          </Link>

          <Link to="/terms" style={{ color: "#1db954", marginRight: "10px" }}>
            Terms
          </Link>

          <Link to="/debug" style={{ color: "orange", marginRight: "10px" }}>
            Debug
          </Link>

          <Link to="/admin" style={{ color: "gold", marginRight: "10px" }}>
            Admin
          </Link>

          {/* 🔐 AUTH AREA */}
          <div style={{ marginLeft: "auto", display: "flex", gap: "10px" }}>
            {user ? (
              <button
                onClick={handleLogout}
                style={{
                  background: "red",
                  color: "white",
                  border: "none",
                  padding: "8px 12px",
                  cursor: "pointer",
                }}
              >
                Logout
              </button>
            ) : (
              <>
                <Link to="/login" style={{ color: "white" }}>
                  Login
                </Link>

                <Link to="/login?mode=signup" style={{ color: "lightgreen" }}>
                  Signup
                </Link>
              </>
            )}
          </div>
        </nav>

        {/* 🧠 ROUTES */}
        <Routes>
          <Route path="/" element={<Home />} />

          {/* 👇 PROTECTED LIBRARY ROUTE */}
          <Route
            path="/library"
            element={
              user?.role !== "listener" ? <Library /> : <Home />
            }
          />

          <Route path="/upload" element={<Upload />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/debug" element={<DebugProfiles />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>

        {/* 🎬 VIDEO SYSTEM */}
        <VideoStage />

        {/* 🎧 MINI PLAYER */}
        <MiniPlayer />
      </div>
    </BrowserRouter>
  );
}