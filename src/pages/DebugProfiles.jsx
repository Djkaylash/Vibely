import { useEffect } from "react";
import { supabase } from "../lib/supabase";

export default function DebugProfiles() {
  useEffect(() => {
    const check = async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .limit(1);

      if (error) {
        console.log("❌ Error:", error.message);
        return;
      }

      console.log("✅ PROFILE SAMPLE:", data);

      if (data?.length > 0) {
        console.log("🔎 Columns:", Object.keys(data[0]));

        if (Object.keys(data[0]).includes("username")) {
          console.log("⚠️ username EXISTS — safe to remove");
        } else {
          console.log("✅ username NOT FOUND");
        }
      }
    };

    check();
  }, []);

  return (
    <div style={{ padding: "20px", color: "white" }}>
      <h2>Debug Profiles</h2>
      <p>Check browser console (F12)</p>
    </div>
  );
}