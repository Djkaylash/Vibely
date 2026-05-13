import { supabase } from "./lib/supabase";

async function checkProfiles() {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .limit(1);

  if (error) {
    console.log("❌ Error reading profiles:", error.message);
    return;
  }

  console.log("✅ Profiles sample data:", data);

  // check if username exists
  if (data.length > 0) {
    const hasUsername = Object.keys(data[0]).includes("username");

    if (hasUsername) {
      console.log("⚠️ username COLUMN EXISTS — safe to delete after cleanup");
    } else {
      console.log("✅ username COLUMN NOT FOUND — already removed or safe");
    }
  } else {
    console.log("⚠️ No data in profiles table yet");
  }
}

checkProfiles();