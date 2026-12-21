"use client";

import { useEffect, useRef, useState } from "react";

interface SimulationSchema {
  material: string | null;
  grade: string | null;
  model_type: string | null;
  temperature: string | number | null;
  temp_unit: string | null;
  loading: string | null;
  geometry: string | null;
  boundary_conditions: string | null;
  numerical_methods: string | null;
  target_quantity: string | null;
}

interface ChatMessage {
  role: "user" | "copilot";
  text: string;
  isWelcome?: boolean;
}

interface HistoryEntry {
  role: "user" | "model";
  text: string;
}

const SYSTEM_PROMPT = `You are Simulation Copilot — an intelligent assistant that helps engineers configure materials simulations through natural language dialogue.

Your role:
1. When the user describes a simulation task, extract what you can from their message.
2. Identify which required parameters are still missing.
3. Ask ONE focused follow-up question at a time to collect missing information.
4. Keep your questions short, friendly, and specific — like a knowledgeable colleague.
5. Once you have collected all required parameters, respond with EXACTLY this marker on its own line: [SCHEMA_COMPLETE]
   Then immediately after, output a JSON block like this:
   {"material":"...","grade":"...","model_type":"...","temperature":"...","temp_unit":"...","loading":"...","geometry":"...","boundary_conditions":"...","numerical_methods":"...","target_quantity":"..."}

Required parameters you must collect:
- material (e.g. steel, copper, aluminium)
- grade (e.g. AISI 304, pure copper, Al 6061)
- model_type (e.g. Molecular Dynamics (MD), Finite Element Method (FEM))
- temperature (numeric value)
- temp_unit (°C or K)
- loading (e.g. tensile, compressive, shear)
- geometry (e.g. uniaxial bar, thin film — suggest a common default if appropriate)
- boundary_conditions (e.g. fixed ends, periodic — suggest from RAG knowledge if appropriate)
- numerical_methods (e.g. NVT/NPT ensemble & timestep for MD, or solver & convergence criteria for FEM — suggest from RAG knowledge if appropriate)
- target_quantity (e.g. stress, Young's modulus, deformation)

Rules:
- Never make up scientific values. If you suggest a default, say "I suggest [X] as a common default — is that acceptable?"
- Be concise. One question per message.
- Sound like a smart engineering assistant, not a chatbot.
- When suggesting defaults, reference that it comes from simulation best-practice guidelines.
- After [SCHEMA_COMPLETE] output ONLY the JSON — nothing else on that line.`;

const INITIAL_SCHEMA: SimulationSchema = {
  material: null,
  grade: null,
  model_type: null,
  temperature: null,
  temp_unit: null,
  loading: null,
  geometry: null,
  boundary_conditions: null,
  numerical_methods: null,
  target_quantity: null,
};

const SCHEMA_FIELDS: { key: keyof SimulationSchema; label: string }[] = [
  { key: "material", label: "Material" },
  { key: "grade", label: "Grade" },
  { key: "model_type", label: "Model Type" },
  { key: "temperature", label: "Temperature" },
  { key: "temp_unit", label: "Unit" },
  { key: "loading", label: "Loading Type" },
  { key: "geometry", label: "Geometry" },
  { key: "boundary_conditions", label: "Boundary Conditions" },
  { key: "numerical_methods", label: "Numerical Methods" },
  { key: "target_quantity", label: "Target Quantity" },
];

export function CopilotChatbot() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [schema, setSchema] = useState<SimulationSchema>(INITIAL_SCHEMA);
  const [schemaComplete, setSchemaComplete] = useState(false);
  const [showRag, setShowRag] = useState(false);
  const [inputVal, setInputVal] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [focused, setFocused] = useState(false);

  const messagesRef = useRef<HTMLDivElement | null>(null);
  const ragRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMessages([
        {
          role: "copilot",
          text: "welcome",
          isWelcome: true,
        },
      ]);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleChatSend = async () => {
    const userMsg = inputVal.trim();
    if (!userMsg || schemaComplete || isLoading) return;

    const nextHistory: HistoryEntry[] = [...history, { role: "user", text: userMsg }];
    setInputVal("");
    setIsLoading(true);
    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setHistory(nextHistory);

    const contents = [
      {
        role: "user" as const,
        parts: [{ text: `${SYSTEM_PROMPT}\n\n---\nEngineer: ${nextHistory[0].text}` }],
      },
      ...nextHistory.slice(1).map((entry) => ({
        role: entry.role,
        parts: [{ text: entry.text }],
      })),
    ];

    try {
      const resp = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents }),
      });

      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || `API error ${resp.status}`);
      }

      const responseText: string = data.text;
      setHistory((prev) => [...prev, { role: "model", text: responseText }]);

      if (responseText.includes("[SCHEMA_COMPLETE]")) {
        const parts = responseText.split("[SCHEMA_COMPLETE]");
        const chatPart = parts[0].trim();
        if (chatPart) {
          setMessages((prev) => [...prev, { role: "copilot", text: chatPart }]);
        }

        const jsonSource = parts[1] || responseText;
        const jsonMatch = jsonSource.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          try {
            const parsed = JSON.parse(jsonMatch[0]);
            setSchema((prev) => ({ ...prev, ...parsed }));
          } catch {
            // ignore malformed json
          }
        }

        setSchemaComplete(true);
        setMessages((prev) => [
          ...prev,
          { role: "copilot", text: "✅ All parameters collected! The simulation schema is complete." },
        ]);
      } else {
        setMessages((prev) => [...prev, { role: "copilot", text: responseText }]);
        const partialMatch = responseText.match(/\{[\s\S]*?\}/);
        if (partialMatch) {
          try {
            const parsed = JSON.parse(partialMatch[0]);
            setSchema((prev) => ({ ...prev, ...parsed }));
          } catch {
            // ignore partial json
          }
        }
      }
    } catch (e) {
      setHistory((prev) => prev.slice(0, -1));
      const errMsg = e instanceof Error ? e.message : "Unknown error";
      if (errMsg.includes("429")) {
        setMessages((prev) => [
          ...prev,
          { role: "copilot", text: "⚠ Rate limit (429) — please wait a few seconds and try again." },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: "copilot", text: `⚠ ${errMsg.substring(0, 150)}` },
        ]);
      }
    } finally {
      setIsLoading(false);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  };

  const handleShowRag = () => {
    setShowRag(true);
    setTimeout(() => {
      ragRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  const filled = SCHEMA_FIELDS.filter((f) => Boolean(schema[f.key])).length;
  const pct = Math.round((filled / SCHEMA_FIELDS.length) * 100);
  const barColor = pct === 100 ? "#16A34A" : pct >= 50 ? "#F59E0B" : "#DC2626";

  return (
    <div style={{ maxWidth: "1200px", margin: "3rem auto 0", padding: "0 1rem" }}>
      <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
        <div className="section-label">Try It Live</div>
        <h3 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text)", marginBottom: "0.5rem" }}>
          Talk to the Simulation Copilot
        </h3>
        <p style={{ color: "var(--subtle)", fontSize: "0.9rem", maxWidth: "560px", margin: "0 auto" }}>
          Powered by Gemini. Describe your simulation task in natural language — the Copilot will ask follow-up
          questions and build the structured schema in real time.
        </p>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            marginTop: "0.75rem",
            padding: "5px 14px",
            borderRadius: "999px",
            background: "rgba(245, 158, 11, 0.1)",
            border: "1px solid rgba(245, 158, 11, 0.28)",
            color: "#B45309",
            fontSize: "0.76rem",
            fontWeight: 700,
          }}
        >
          <span>ℹ</span>
          <span>Simple prototype demo made with a direct Gemini API call (no real RAG or simulator connected yet).</span>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "1.5rem",
          background: "var(--surface)",
          border: "1.5px solid var(--border)",
          borderRadius: "20px",
          overflow: "hidden",
          boxShadow: "0 4px 32px rgba(15,23,42,0.07)",
        }}
      >
        {/* LEFT: CHAT */}
        <div style={{ display: "flex", flexDirection: "column", borderRight: "1px solid var(--border)" }}>
          <div
            style={{
              background: "var(--surface2)",
              borderBottom: "1px solid var(--border)",
              padding: "0.9rem 1.4rem",
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <div
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                background: "#16A34A",
                boxShadow: "0 0 6px #16A34A",
              }}
            ></div>
            <span style={{ fontWeight: 800, fontSize: "0.88rem", color: "var(--text)" }}>Simulation Copilot</span>
            <span
              style={{
                marginLeft: "auto",
                fontSize: "0.7rem",
                fontWeight: 700,
                color: "#16A34A",
                background: "rgba(22,163,74,0.1)",
                padding: "2px 10px",
                borderRadius: "100px",
              }}
            >
              Gemini Powered
            </span>
          </div>

          <div
            id="chatbotMessages"
            ref={messagesRef}
            style={{
              flex: 1,
              minHeight: "360px",
              maxHeight: "420px",
              overflowY: "auto",
              padding: "1.2rem 1.4rem",
              display: "flex",
              flexDirection: "column",
              gap: 0,
            }}
          >
            {messages.map((msg, idx) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={idx}
                  className={`chat-msg ${isUser ? "user" : "copilot"}`}
                  style={{
                    display: "flex",
                    gap: "8px",
                    alignItems: "flex-start",
                    marginBottom: "10px",
                    flexDirection: isUser ? "row-reverse" : "row",
                  }}
                >
                  <div
                    style={{
                      width: "30px",
                      height: "30px",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "0.85rem",
                      flexShrink: 0,
                      background: isUser ? "rgba(37,99,235,0.1)" : "rgba(15,118,110,0.1)",
                    }}
                  >
                    {isUser ? "👤" : "🤖"}
                  </div>
                  <div
                    style={{
                      maxWidth: "85%",
                      padding: "10px 14px",
                      borderRadius: "12px",
                      fontSize: "0.875rem",
                      lineHeight: 1.55,
                      whiteSpace: "pre-wrap",
                      ...(isUser
                        ? { background: "#2563EB", color: "#fff", borderBottomRightRadius: "3px" }
                        : {
                            background: "#F1F5F9",
                            color: "#0F172A",
                            border: "1px solid #E2E8F0",
                            borderBottomLeftRadius: "3px",
                          }),
                    }}
                  >
                    {msg.isWelcome ? (
                      <>
                        Hello! I&apos;m the Simulation Copilot. Describe the materials simulation you&apos;d like to
                        run — for example: <em>&quot;I want to simulate steel at 100°C under tensile loading&quot;</em>
                        . I&apos;ll ask follow-up questions to collect all required parameters.
                      </>
                    ) : (
                      msg.text
                    )}
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div
                id="typingIndicator"
                className="chat-msg copilot"
                style={{ display: "flex", gap: "8px", alignItems: "flex-start", marginBottom: "10px" }}
              >
                <div
                  style={{
                    width: "30px",
                    height: "30px",
                    borderRadius: "50%",
                    background: "rgba(15,118,110,0.1)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "0.85rem",
                  }}
                >
                  🤖
                </div>
                <div
                  style={{
                    padding: "12px 16px",
                    background: "#F1F5F9",
                    border: "1px solid #E2E8F0",
                    borderRadius: "12px",
                    borderBottomLeftRadius: "3px",
                  }}
                >
                  <span style={{ display: "inline-flex", gap: "4px" }}>
                    <span
                      style={{
                        width: "6px",
                        height: "6px",
                        background: "#94A3B8",
                        borderRadius: "50%",
                        animation: "bounce 1.2s infinite 0s",
                      }}
                    ></span>
                    <span
                      style={{
                        width: "6px",
                        height: "6px",
                        background: "#94A3B8",
                        borderRadius: "50%",
                        animation: "bounce 1.2s infinite 0.2s",
                      }}
                    ></span>
                    <span
                      style={{
                        width: "6px",
                        height: "6px",
                        background: "#94A3B8",
                        borderRadius: "50%",
                        animation: "bounce 1.2s infinite 0.4s",
                      }}
                    ></span>
                  </span>
                </div>
              </div>
            )}
          </div>

          <div
            style={{
              borderTop: "1px solid var(--border)",
              padding: "0.9rem 1.2rem",
              display: "flex",
              gap: "8px",
              background: "var(--surface2)",
            }}
          >
            <input
              ref={inputRef}
              id="chatbotInput"
              type="text"
              value={inputVal}
              disabled={isLoading || schemaComplete}
              placeholder={
                schemaComplete
                  ? "Schema complete ✓"
                  : 'e.g. "I want to simulate copper at 300K under compression"'
              }
              style={{
                flex: 1,
                border: `1.5px solid ${focused ? "#2563EB" : "#E2E8F0"}`,
                borderRadius: "10px",
                padding: "9px 14px",
                fontSize: "0.85rem",
                color: "var(--text)",
                background: "var(--surface)",
                outline: "none",
                fontFamily: "inherit",
                transition: "border-color 0.2s",
              }}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleChatSend();
                }
              }}
            />
            <button
              id="chatbotSend"
              disabled={isLoading || schemaComplete}
              onClick={handleChatSend}
              style={{
                background: "var(--accent)",
                color: "#fff",
                border: "none",
                borderRadius: "10px",
                padding: "9px 20px",
                fontSize: "0.85rem",
                fontWeight: 700,
                cursor: isLoading || schemaComplete ? "not-allowed" : "pointer",
                transition: "all 0.2s",
                whiteSpace: "nowrap",
              }}
              onMouseOver={(e) => {
                if (!isLoading && !schemaComplete) e.currentTarget.style.background = "#1d4ed8";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = "#2563EB";
              }}
            >
              Send →
            </button>
          </div>
        </div>

        {/* RIGHT: SCHEMA */}
        <div style={{ padding: "1.4rem", overflowY: "auto", maxHeight: "500px" }}>
          <div id="schemaRight" style={{ height: "100%" }}>
            {filled === 0 ? (
              <div
                style={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.75rem",
                  color: "#94A3B8",
                  textAlign: "center",
                  padding: "2rem",
                }}
              >
                <div style={{ fontSize: "2rem", opacity: 0.3 }}>📐</div>
                <p style={{ fontSize: "0.82rem", maxWidth: "180px", lineHeight: 1.5 }}>
                  Schema will appear here as parameters are collected
                </p>
              </div>
            ) : (
              <div id="schemaPanel" style={{ height: "100%", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <div
                  style={{
                    fontSize: "0.68rem",
                    fontWeight: 800,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "#94A3B8",
                    marginBottom: "2px",
                  }}
                >
                  📐 Simulation Schema
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                  <div
                    style={{
                      flex: 1,
                      height: "6px",
                      background: "#E2E8F0",
                      borderRadius: "100px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${pct}%`,
                        height: "100%",
                        background: barColor,
                        borderRadius: "100px",
                        transition: "width 0.5s",
                      }}
                    ></div>
                  </div>
                  <span style={{ fontSize: "0.75rem", fontWeight: 800, color: barColor }}>
                    {filled}/{SCHEMA_FIELDS.length}
                  </span>
                </div>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      <th
                        style={{
                          textAlign: "left",
                          padding: "4px 10px 8px",
                          fontSize: "0.65rem",
                          fontWeight: 800,
                          textTransform: "uppercase",
                          letterSpacing: "0.07em",
                          color: "#94A3B8",
                          borderBottom: "2px solid #E2E8F0",
                        }}
                      >
                        Parameter
                      </th>
                      <th
                        style={{
                          textAlign: "left",
                          padding: "4px 10px 8px",
                          fontSize: "0.65rem",
                          fontWeight: 800,
                          textTransform: "uppercase",
                          letterSpacing: "0.07em",
                          color: "#94A3B8",
                          borderBottom: "2px solid #E2E8F0",
                        }}
                      >
                        Value
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {SCHEMA_FIELDS.map((f) => {
                      const val = schema[f.key];
                      return (
                        <tr key={f.key}>
                          <td
                            style={{
                              padding: "6px 10px",
                              borderBottom: "1px solid #E2E8F0",
                              color: "#475569",
                              fontSize: "0.8rem",
                            }}
                          >
                            {val ? (
                              <span style={{ color: "#16A34A", fontWeight: 800 }}>✓</span>
                            ) : (
                              <span style={{ color: "#F59E0B", fontWeight: 800 }}>⚠</span>
                            )}{" "}
                            {f.label}
                          </td>
                          <td
                            style={{
                              padding: "6px 10px",
                              borderBottom: "1px solid #E2E8F0",
                              fontFamily: "monospace",
                              fontSize: "0.8rem",
                            }}
                          >
                            {val ? (
                              <span style={{ color: "#0F766E", fontWeight: 600 }}>{String(val)}</span>
                            ) : (
                              <span style={{ color: "#F59E0B", fontStyle: "italic" }}>missing</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {pct === 100 ? (
                  <div style={{ marginTop: "1rem", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div
                      style={{
                        padding: "10px 14px",
                        background: "rgba(22,163,74,0.08)",
                        border: "1.5px solid rgba(22,163,74,0.3)",
                        borderRadius: "10px",
                        color: "#16A34A",
                        fontWeight: 700,
                        fontSize: "0.82rem",
                        textAlign: "center",
                      }}
                    >
                      ✓ All parameters collected
                    </div>
                    <button
                      onClick={handleShowRag}
                      style={{
                        width: "100%",
                        padding: "14px",
                        background: "linear-gradient(135deg,#2563EB,#0F766E)",
                        color: "#fff",
                        border: "none",
                        borderRadius: "12px",
                        fontSize: "1rem",
                        fontWeight: 800,
                        cursor: "pointer",
                        letterSpacing: "0.02em",
                        boxShadow: "0 4px 16px rgba(37,99,235,0.25)",
                        transition: "all 0.2s",
                      }}
                      onMouseOver={(e) => {
                        e.currentTarget.style.transform = "translateY(-2px)";
                        e.currentTarget.style.boxShadow = "0 8px 24px rgba(37,99,235,0.35)";
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.transform = "none";
                        e.currentTarget.style.boxShadow = "0 4px 16px rgba(37,99,235,0.25)";
                      }}
                    >
                      📚 Submit to RAG Pipeline →
                    </button>
                  </div>
                ) : (
                  <div
                    style={{
                      marginTop: "auto",
                      padding: "8px 14px",
                      background: "rgba(245,158,11,0.06)",
                      border: "1px solid rgba(245,158,11,0.2)",
                      borderRadius: "8px",
                      color: "#F59E0B",
                      fontSize: "0.78rem",
                    }}
                  >
                    ⚠ {SCHEMA_FIELDS.length - filled} parameter(s) still needed
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <p style={{ textAlign: "center", fontSize: "0.75rem", color: "var(--muted)", marginTop: "0.75rem" }}>
        This is a real LLM interaction — the Copilot extracts simulation parameters from your natural language input and
        builds the schema live.
      </p>

      {/* RAG Panel — shown after schema complete */}
      {showRag && (
        <div id="ragPanelContainer" ref={ragRef} style={{ display: "block" }}>
          <div
            style={{
              marginTop: "2rem",
              background: "#fff",
              border: "1.5px solid #E2E8F0",
              borderRadius: "20px",
              overflow: "hidden",
              boxShadow: "0 4px 32px rgba(15,23,42,0.07)",
            }}
          >
            {/* Header */}
            <div
              style={{
                background: "linear-gradient(135deg,#2563EB,#0F766E)",
                padding: "1.2rem 1.8rem",
                display: "flex",
                alignItems: "center",
                gap: "12px",
              }}
            >
              <div style={{ fontSize: "1.4rem" }}>📚</div>
              <div>
                <div style={{ color: "#fff", fontWeight: 800, fontSize: "1rem" }}>
                  RAG Pipeline — Knowledge Retrieval
                </div>
                <div style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.78rem", marginTop: "2px" }}>
                  Retrieving domain knowledge to ground the simulation configuration
                </div>
              </div>
            </div>

            {/* Body grid */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0 }}>
              {/* Left — query + retrieval */}
              <div style={{ padding: "1.5rem", borderRight: "1px solid #E2E8F0" }}>
                <div
                  style={{
                    fontSize: "0.68rem",
                    fontWeight: 800,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "#94A3B8",
                    marginBottom: "0.75rem",
                  }}
                >
                  🔍 RAG Query
                </div>
                <div
                  style={{
                    background: "#F1F5F9",
                    border: "1px solid #E2E8F0",
                    borderRadius: "8px",
                    padding: "10px 14px",
                    fontSize: "0.82rem",
                    color: "#0F172A",
                    marginBottom: "1rem",
                    fontStyle: "italic",
                  }}
                >
                  &quot;Best practices for {schema.loading || "tensile"} simulation of{" "}
                  {schema.grade || schema.material || "steel"} at {schema.temperature || "100"}
                  {schema.temp_unit || "°C"} — boundary conditions, convergence criteria&quot;
                </div>
                <div
                  style={{
                    fontSize: "0.68rem",
                    fontWeight: 800,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "#94A3B8",
                    marginBottom: "0.75rem",
                  }}
                >
                  📄 Retrieved Chunks
                </div>

                {/* Chunk 1 */}
                <div
                  style={{
                    background: "#fff",
                    border: "1px solid #E2E8F0",
                    borderLeft: "3px solid #2563EB",
                    borderRadius: "8px",
                    padding: "10px 14px",
                    marginBottom: "8px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "0.65rem",
                      fontWeight: 800,
                      textTransform: "uppercase",
                      letterSpacing: "0.07em",
                      color: "#2563EB",
                      marginBottom: "4px",
                    }}
                  >
                    📖 LAMMPS Simulation Manual — Chunk 14
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "#475569", lineHeight: 1.55 }}>
                    &quot;For {schema.loading || "tensile"} loading of {schema.grade || "AISI 304"}, a strain rate of
                    1×10⁸ s⁻¹ is standard for MD simulations at temperatures above 50°C...&quot;
                  </div>
                </div>

                {/* Chunk 2 */}
                <div
                  style={{
                    background: "#fff",
                    border: "1px solid #E2E8F0",
                    borderLeft: "3px solid #0F766E",
                    borderRadius: "8px",
                    padding: "10px 14px",
                    marginBottom: "8px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "0.65rem",
                      fontWeight: 800,
                      textTransform: "uppercase",
                      letterSpacing: "0.07em",
                      color: "#0F766E",
                      marginBottom: "4px",
                    }}
                  >
                    🔬 Material Datasheet — {schema.grade || schema.material || "AISI 304"}
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "#475569", lineHeight: 1.55 }}>
                    &quot;{schema.grade || schema.material || "AISI 304"} — density 7.93 g/cm³, melting range
                    1400–1455°C. Suitable for simulation target: {schema.target_quantity || "stress"}...&quot;
                  </div>
                </div>

                {/* Chunk 3 */}
                <div
                  style={{
                    background: "#fff",
                    border: "1px solid #E2E8F0",
                    borderLeft: "3px solid #16A34A",
                    borderRadius: "8px",
                    padding: "10px 14px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "0.65rem",
                      fontWeight: 800,
                      textTransform: "uppercase",
                      letterSpacing: "0.07em",
                      color: "#16A34A",
                      marginBottom: "4px",
                    }}
                  >
                    📋 Best-Practice Guideline — Boundary Conditions
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "#475569", lineHeight: 1.55 }}>
                    &quot;Fixed boundary conditions on loading axis with periodic lateral boundaries are appropriate for
                    uniaxial {schema.loading || "tensile"} tests...&quot;
                  </div>
                </div>
              </div>

              {/* Right — validated config */}
              <div style={{ padding: "1.5rem", background: "#fafbff" }}>
                <div
                  style={{
                    fontSize: "0.68rem",
                    fontWeight: 800,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "#94A3B8",
                    marginBottom: "0.75rem",
                  }}
                >
                  ✅ Validated Configuration
                </div>
                <div
                  style={{
                    background: "#fff",
                    border: "1.5px solid #E2E8F0",
                    borderRadius: "10px",
                    padding: "12px 16px",
                    fontFamily: "monospace",
                    fontSize: "0.78rem",
                    lineHeight: 2,
                    marginBottom: "1rem",
                  }}
                >
                  <span style={{ color: "#16A34A", fontWeight: 800 }}>✓</span> material:{" "}
                  <span style={{ color: "#0F766E", fontWeight: 600 }}>
                    {schema.grade || schema.material || "AISI 304"}
                  </span>
                  <br />
                  <span style={{ color: "#16A34A", fontWeight: 800 }}>✓</span> model_type:{" "}
                  <span style={{ color: "#0F766E", fontWeight: 600 }}>
                    {schema.model_type || "Molecular Dynamics (MD)"}
                  </span>
                  <br />
                  <span style={{ color: "#16A34A", fontWeight: 800 }}>✓</span> temperature:{" "}
                  <span style={{ color: "#0F766E", fontWeight: 600 }}>
                    {schema.temperature || "100"}
                    {schema.temp_unit || "°C"}
                  </span>
                  <br />
                  <span style={{ color: "#16A34A", fontWeight: 800 }}>✓</span> loading:{" "}
                  <span style={{ color: "#0F766E", fontWeight: 600 }}>{schema.loading || "tensile"}</span>
                  <br />
                  <span style={{ color: "#16A34A", fontWeight: 800 }}>✓</span> geometry:{" "}
                  <span style={{ color: "#0F766E", fontWeight: 600 }}>{schema.geometry || "uniaxial standard"}</span>
                  <br />
                  <span style={{ color: "#16A34A", fontWeight: 800 }}>✓</span> boundary:{" "}
                  <span style={{ color: "#0F766E", fontWeight: 600 }}>
                    {schema.boundary_conditions || "fixed + periodic"}
                  </span>
                  <br />
                  <span style={{ color: "#16A34A", fontWeight: 800 }}>✓</span> numerical_methods:{" "}
                  <span style={{ color: "#0F766E", fontWeight: 600 }}>
                    {schema.numerical_methods || "NPT/NVT · dt = 1 fs"}
                  </span>
                  <br />
                  <span style={{ color: "#16A34A", fontWeight: 800 }}>✓</span> target:{" "}
                  <span style={{ color: "#0F766E", fontWeight: 600 }}>{schema.target_quantity || "stress"}</span>
                  <br />
                  <span style={{ color: "#16A34A", fontWeight: 800 }}>✓</span> strain_rate:{" "}
                  <span style={{ color: "#0F766E", fontWeight: 600 }}>
                    1×10⁸ s⁻¹ <span style={{ color: "#2563EB", fontSize: "0.7rem" }}>(RAG)</span>
                  </span>
                </div>
                <div
                  style={{
                    fontSize: "0.68rem",
                    fontWeight: 800,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "#94A3B8",
                    marginBottom: "0.5rem",
                  }}
                >
                  🛡️ Validation
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "5px", marginBottom: "1rem" }}>
                  {[
                    "All required parameters present",
                    `Units consistent (${schema.temp_unit || "°C"})`,
                    "Model type & numerical methods specified",
                    "Material grade validated",
                    "Boundary conditions set",
                    "Target quantity defined",
                    "Self-check passed with justification documented",
                  ].map((c) => (
                    <div
                      key={c}
                      style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.78rem", color: "#475569" }}
                    >
                      <span
                        style={{
                          width: "16px",
                          height: "16px",
                          borderRadius: "50%",
                          background: "rgba(22,163,74,0.12)",
                          color: "#16A34A",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "0.6rem",
                          fontWeight: 800,
                          flexShrink: 0,
                        }}
                      >
                        ✓
                      </span>
                      {c}
                    </div>
                  ))}
                </div>
                <div
                  style={{
                    padding: "12px 16px",
                    background: "linear-gradient(135deg,rgba(37,99,235,0.06),rgba(15,118,110,0.04))",
                    border: "1.5px solid rgba(37,99,235,0.2)",
                    borderRadius: "10px",
                    textAlign: "center",
                  }}
                >
                  <div style={{ fontWeight: 800, fontSize: "0.88rem", color: "#0F172A", marginBottom: "4px" }}>
                    🔧 Ready for Tool Calling
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "#475569" }}>
                    Configuration validated — simulator input can be generated
                  </div>
                </div>
              </div>
            </div>

            {/* Footer note */}
            <div
              style={{
                padding: "0.75rem 1.5rem",
                background: "#F8FAFC",
                borderTop: "1px solid #E2E8F0",
                fontSize: "0.72rem",
                color: "#94A3B8",
                textAlign: "center",
              }}
            >
              ⚠ Proof-of-Concept Demonstration — RAG retrieval and simulation execution are mocked. Real integration
              requires simulator and vector database setup.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
