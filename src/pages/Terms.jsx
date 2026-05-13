import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function Terms() {
  const [terms, setTerms] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTerms = async () => {
      const { data, error } = await supabase
        .from("legal_documents")
        .select("*")
        .eq("active", true)
        .single();

      if (!error) setTerms(data);
      setLoading(false);
    };

    fetchTerms();
  }, []);

  if (loading) return <p>Loading Terms...</p>;

  return (
    <div style={{ padding: "20px", color: "white" }}>
      <h1>{terms?.title}</h1>
      <p style={{ opacity: 0.7 }}>Version: {terms?.version}</p>

      <div
        style={{
          marginTop: "20px",
          padding: "15px",
          background: "#111",
          borderRadius: "10px",
          height: "400px",
          overflowY: "scroll",
          whiteSpace: "pre-wrap",
        }}
      >
        {terms?.content}
      </div>
    </div>
  );
}