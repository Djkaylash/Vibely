import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function Upload() {
  const [mediaFile, setMediaFile] = useState(null);
  const [mediaURL, setMediaURL] = useState("");
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    setMediaFile(file);

    const fileURL = URL.createObjectURL(file);
    setMediaURL(fileURL);
  };

  // 🚀 UPLOAD FUNCTION (NEW)
  const handleUpload = async () => {
    if (!mediaFile) {
      alert("No file selected");
      return;
    }

    try {
      setUploading(true);

      // 🔐 GET CURRENT USER
      const { data: userData } = await supabase.auth.getUser();
      const user = userData?.user;

      if (!user) {
        alert("You must be logged in");
        return;
      }

      // 📁 UPLOAD FILE TO STORAGE
      const fileName = `${Date.now()}-${mediaFile.name}`;

      const { error: uploadError } = await supabase.storage
        .from("songs")
        .upload(fileName, mediaFile);

      if (uploadError) {
        console.log(uploadError);
        alert("Upload failed");
        return;
      }

      // 🔗 GET PUBLIC URL
      const { data: urlData } = supabase.storage
        .from("songs")
        .getPublicUrl(fileName);

      const file_url = urlData.publicUrl;

      // 💾 SAVE TO DATABASE
      const { error: dbError } = await supabase.from("songs").insert([
        {
          title: mediaFile.name,
          file_url: file_url,

          // 👑 IMPORTANT FIX
          artist_id: user.id,
        },
      ]);

      if (dbError) {
        console.log(dbError);
        alert("Database save failed");
        return;
      }

      alert("Upload successful 🎧");

      setMediaFile(null);
      setMediaURL("");
    } catch (err) {
      console.log(err);
      alert("Something went wrong");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ padding: "30px", color: "white" }}>
      <h1>📤 Upload Media</h1>

      <input
        type="file"
        accept="audio/*,video/mp4"
        onChange={handleFileChange}
        style={{ marginTop: "20px" }}
      />

      {mediaFile && (
        <div style={{ marginTop: "30px" }}>
          <h3>📁 File Ready:</h3>

          <p>{mediaFile.name}</p>

          {/* 👇 ONLY PREVIEW (NOT PLAYER) */}
          {mediaFile.type.startsWith("audio") && (
            <div style={{ marginTop: "15px" }}>
              🎧 Audio file selected (ready to upload)
            </div>
          )}

          {mediaFile.type.startsWith("video") && (
            <div style={{ marginTop: "15px" }}>
              🎬 Video file selected (ready to upload)
            </div>
          )}

          {/* 🚀 UPLOAD BUTTON */}
          <button
            onClick={handleUpload}
            disabled={uploading}
            style={{
              marginTop: "20px",
              padding: "10px 15px",
              background: "#1db954",
              border: "none",
              color: "black",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            {uploading ? "Uploading..." : "Upload to Vibely"}
          </button>
        </div>
      )}
    </div>
  );
}