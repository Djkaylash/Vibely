import { useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate, useLocation } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const isSignup =
    new URLSearchParams(location.search).get("mode") === "signup";

  // AUTH
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // PROFILE
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [surname, setSurname] = useState("");
  const [phone, setPhone] = useState("");

  // ROLE
  const [role, setRole] = useState("listener");

  // ARTIST
  const [stageName, setStageName] = useState("");

  // KRA
  const [kraPin, setKraPin] = useState("");

  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);

  // 🔥 FIXED SIGNUP (STABLE + SYNC SAFE)
  const handleSignup = async () => {
    if (!email || !password) {
      alert("Email and password required");
      return;
    }

    if (!termsAccepted) {
      alert("You must accept Vibely Terms");
      return;
    }

    try {
      setLoading(true);

      // 1. CREATE AUTH USER
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        alert(error.message);
        return;
      }

      const user = data?.user;

      if (!user) {
        alert("Signup failed - no user created");
        return;
      }

      // 2. WAIT FOR SUPABASE SYNC (CRITICAL FIX)
      await new Promise((res) => setTimeout(res, 800));

      // 3. CHECK IF PROFILE EXISTS (PREVENT DUPLICATES)
      const { data: existingProfile } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", user.id)
        .maybeSingle();

      if (existingProfile) {
        alert("Account already initialized");
        navigate("/");
        return;
      }

      // 4. CREATE PROFILE (FULL SAFE STRUCTURE)
      const { error: profileError } = await supabase.from("profiles").insert([
        {
          id: user.id, // 🔥 MUST MATCH AUTH UID
          email: email,

          role: role || "listener",

          first_name: firstName || null,
          middle_name: middleName || null,
          surname: surname || null,
          phone: phone || null,

          stage_name: role === "artist" ? stageName : null,
          kra_pin: kraPin || null,

          banned: false,
          ban_reason: null,

          terms_accepted: true,
          terms_version: "v1.0",
          terms_accepted_at: new Date().toISOString(),

          created_at: new Date().toISOString(),
        },
      ]);

      if (profileError) {
        console.log("Profile error:", profileError);
        alert("Profile creation failed");
        return;
      }

      alert("Signup successful 🎧 Welcome to Vibely");

      navigate("/");
    } catch (err) {
      console.log(err);
      alert("Signup failed");
    } finally {
      setLoading(false);
    }
  };

  // 🔥 LOGIN (SAFE)
  const handleLogin = async () => {
    try {
      setLoading(true);

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        alert(error.message);
        return;
      }

      alert("Login successful 🎧");
      navigate("/");
    } catch (err) {
      console.log(err);
      alert("Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0d0d0d",
        color: "white",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          width: "350px",
          background: "#161616",
          padding: "25px",
          borderRadius: "12px",
        }}
      >
        <h2>
          {isSignup ? "Create Vibely Account 🎧" : "Login"}
        </h2>

        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ width: "100%", marginBottom: 10, padding: 10 }}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ width: "100%", marginBottom: 10, padding: 10 }}
        />

        {/* SIGNUP FIELDS */}
        {isSignup && (
          <>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={{ width: "100%", marginBottom: 10, padding: 10 }}
            >
              <option value="listener">Listener</option>
              <option value="artist">Artist</option>
            </select>

            <input
              placeholder="First Name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              style={{ width: "100%", marginBottom: 10, padding: 10 }}
            />

            <input
              placeholder="Middle Name"
              value={middleName}
              onChange={(e) => setMiddleName(e.target.value)}
              style={{ width: "100%", marginBottom: 10, padding: 10 }}
            />

            <input
              placeholder="Surname"
              value={surname}
              onChange={(e) => setSurname(e.target.value)}
              style={{ width: "100%", marginBottom: 10, padding: 10 }}
            />

            <input
              placeholder="Phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              style={{ width: "100%", marginBottom: 10, padding: 10 }}
            />

            {role === "artist" && (
              <input
                placeholder="Stage Name"
                value={stageName}
                onChange={(e) => setStageName(e.target.value)}
                style={{ width: "100%", marginBottom: 10, padding: 10 }}
              />
            )}

            <input
              placeholder="KRA PIN"
              value={kraPin}
              onChange={(e) => setKraPin(e.target.value)}
              style={{ width: "100%", marginBottom: 10, padding: 10 }}
            />

            <label style={{ fontSize: 12 }}>
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
              />{" "}
              I agree to Vibely Terms
            </label>
          </>
        )}

        <button
          onClick={isSignup ? handleSignup : handleLogin}
          disabled={loading}
          style={{
            width: "100%",
            marginTop: 10,
            padding: 12,
            background: "#1db954",
            border: "none",
            fontWeight: "bold",
          }}
        >
          {loading
            ? "Loading..."
            : isSignup
            ? "Create Account"
            : "Login"}
        </button>
      </div>
    </div>
  );
}