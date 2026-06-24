import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [currentUser, setCurrentUser] = useState(null);
  const [currentProfile, setCurrentProfile] = useState(null);

  const navigate = useNavigate();

  // 🔐 ADMIN ACCESS CHECK
  async function checkAccess() {
    try {
      // 🔥 GET AUTH USER
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        console.log("AUTH ERROR:", authError);

        alert("Please login first");
        navigate("/login");
        return;
      }

      console.log("AUTH USER:", user);

      setCurrentUser(user);

      // 🔥 GET PROFILE
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      console.log("PROFILE:", profile);
      console.log("PROFILE ERROR:", profileError);

      // 🚨 PROFILE MISSING
      if (profileError) {
        alert("Database access error");
        console.log(profileError);
        navigate("/");
        return;
      }

      if (!profile) {
        alert("Profile not found");
        navigate("/");
        return;
      }

      setCurrentProfile(profile);

      // 🚨 NOT ADMIN
      if (profile.role !== "admin") {
        alert("Access denied: Admins only");
        navigate("/");
        return;
      }

      // ✅ ADMIN VERIFIED
      await fetchUsers();
    } catch (err) {
      console.log("ACCESS CHECK ERROR:", err);
      alert("Unable to verify admin access");
      navigate("/");
    } finally {
      setLoading(false);
    }
  }

  // 👥 FETCH USERS
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    checkAccess();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function fetchUsers() {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.log("FETCH USERS ERROR:", error);
        alert("Failed to load users");
        return;
      }

      setUsers(data || []);
    } catch (err) {
      console.log("FETCH ERROR:", err);
    }
  }

  // 🔄 UPDATE ROLE
  const updateRole = async (id, role) => {
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ role })
        .eq("id", id);

      if (error) {
        console.log(error);
        alert("Failed to update role");
        return;
      }

      fetchUsers();

      alert("Role updated successfully");
    } catch (err) {
      console.log(err);
    }
  };

  // 🚫 BAN / UNBAN USER
  const toggleBan = async (user) => {
    try {
      let reason = null;

      // ASK REASON ONLY WHEN BANNING
      if (!user.banned) {
        reason = prompt("Enter ban reason:");

        if (!reason) {
          reason = "Violation of Vibely Terms";
        }
      }

      const { error } = await supabase
        .from("profiles")
        .update({
          banned: !user.banned,
          ban_reason: user.banned ? null : reason,
        })
        .eq("id", user.id);

      if (error) {
        console.log(error);
        alert("Failed to update user");
        return;
      }

      fetchUsers();

      alert(
        user.banned
          ? "User unbanned successfully"
          : "User banned successfully"
      );
    } catch (err) {
      console.log(err);
    }
  };

  // ⏳ LOADING
  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#0d0d0d",
          color: "white",
          padding: "30px",
        }}
      >
        <h2>Loading Vibely Admin Dashboard...</h2>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0d0d0d",
        color: "white",
        padding: "25px",
      }}
    >
      {/* HEADER */}
      <div
        style={{
          marginBottom: "30px",
          padding: "20px",
          background: "#161616",
          borderRadius: "12px",
          border: "1px solid #333",
        }}
      >
        <h1 style={{ marginBottom: "10px", color: "#1db954" }}>
          👑 Vibely Admin Dashboard
        </h1>

        <p>
          Logged in as:{" "}
          <strong>{currentUser?.email}</strong>
        </p>

        <p>
          Role:{" "}
          <span style={{ color: "gold" }}>
            {currentProfile?.role}
          </span>
        </p>
      </div>

      {/* SYSTEM INFO */}
      <div
        style={{
          background: "#161616",
          padding: "20px",
          borderRadius: "12px",
          marginBottom: "30px",
          border: "1px solid #333",
        }}
      >
        <h2>📜 Vibely System Status</h2>

        <p>✔ ISRC Engine: ACTIVE</p>
        <p>✔ ISNI Publisher: 0000000529729150</p>
        <p>✔ Revenue Split: 70% Artist / 30% Vibely</p>
        <p>✔ Copyright Protection: ACTIVE</p>
        <p>✔ Ban System: ACTIVE</p>
        <p>✔ Terms Enforcement: ACTIVE</p>
      </div>

      {/* USERS TABLE */}
      <div
        style={{
          background: "#161616",
          padding: "20px",
          borderRadius: "12px",
          border: "1px solid #333",
          overflowX: "auto",
        }}
      >
        <h2 style={{ marginBottom: "20px" }}>
          👥 User Management
        </h2>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
          }}
        >
          <thead>
            <tr
              style={{
                borderBottom: "1px solid #333",
                textAlign: "left",
              }}
            >
              <th style={{ padding: "10px" }}>Email</th>
              <th style={{ padding: "10px" }}>Role</th>
              <th style={{ padding: "10px" }}>Phone</th>
              <th style={{ padding: "10px" }}>KRA PIN</th>
              <th style={{ padding: "10px" }}>Status</th>
              <th style={{ padding: "10px" }}>Actions</th>
            </tr>
          </thead>

          <tbody>
            {users.map((u) => (
              <tr
                key={u.id}
                style={{
                  borderBottom: "1px solid #222",
                }}
              >
                {/* EMAIL */}
                <td style={{ padding: "12px" }}>
                  {u.email}
                </td>

                {/* ROLE */}
                <td style={{ padding: "12px" }}>
                  <select
                    value={u.role}
                    onChange={(e) =>
                      updateRole(u.id, e.target.value)
                    }
                    style={{
                      padding: "8px",
                      background: "#0d0d0d",
                      color: "white",
                      border: "1px solid #333",
                    }}
                  >
                    <option value="listener">
                      Listener
                    </option>

                    <option value="artist">
                      Artist
                    </option>

                    <option value="admin">
                      Admin
                    </option>
                  </select>
                </td>

                {/* PHONE */}
                <td style={{ padding: "12px" }}>
                  {u.phone || "-"}
                </td>

                {/* KRA */}
                <td style={{ padding: "12px" }}>
                  {u.kra_pin || "-"}
                </td>

                {/* STATUS */}
                <td style={{ padding: "12px" }}>
                  {u.banned ? (
                    <span style={{ color: "red" }}>
                      BANNED
                    </span>
                  ) : (
                    <span style={{ color: "#1db954" }}>
                      ACTIVE
                    </span>
                  )}
                </td>

                {/* ACTIONS */}
                <td style={{ padding: "12px" }}>
                  <button
                    onClick={() => toggleBan(u)}
                    style={{
                      background: u.banned
                        ? "#1db954"
                        : "red",
                      color: "white",
                      border: "none",
                      padding: "8px 12px",
                      cursor: "pointer",
                      borderRadius: "6px",
                    }}
                  >
                    {u.banned ? "Unban" : "Ban"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {users.length === 0 && (
          <p style={{ marginTop: "20px" }}>
            No users found.
          </p>
        )}
      </div>
    </div>
  );
}
