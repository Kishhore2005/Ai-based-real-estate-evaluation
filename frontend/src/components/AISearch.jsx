import React, { useMemo, useState } from "react";
import { ChatBubbleLeftRightIcon, XMarkIcon, MicrophoneIcon } from "@heroicons/react/24/outline";

const AISearch = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false); // NEW: Voice recording state
  const [predictionData, setPredictionData] = useState({});

  // Hardcoded settings (based on previous requests)
  const DEFAULT_PROVIDER = "openai"; 
  const DEFAULT_TONE = "professional"; 
  const DEFAULT_LENGTH = "medium"; 

  // Fix for environment variable access compatibility
  const baseUrl = useMemo(() => {
    if (typeof VITE_API_URL !== 'undefined') {
      return VITE_API_URL;
    }
    if (typeof process !== 'undefined' && process.env && process.env.VITE_API_URL) {
      return process.env.VITE_API_URL;
    }
    return "http://localhost:8000";
  }, []);

  const sendToAssistant = async (userText) => {
    const systemPrompt = "You are an AI assistant for a real-estate app. Help users estimate house prices and explain factors. If they provide structured details (bedrooms, bathrooms, living area, lot area, floors, waterfront, views, condition, grade, built year, renovation year, postal code, latitude, longitude, schools nearby, distance from airport, date, area category), summarize them and, if possible, produce a reasoned estimate. If exact model prediction is required, guide them to provide missing fields succinctly. Keep responses helpful and engaging.";

    // Conversation history (last 10 for context)
    const history = messages.slice(-10).map((m) => ({
      role: m.user === "You" ? "user" : "assistant",
      content: m.text,
    }));

    try {
      const response = await fetch(`${baseUrl}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system: systemPrompt,
          message: userText,
          history: history,
          // Hardcoded provider, tone, and length
          provider: DEFAULT_PROVIDER, 
          tone: DEFAULT_TONE, 
          length: DEFAULT_LENGTH
        }),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `HTTP ${response.status}`);
      }
      const data = await response.json();
      return data.reply || "(No reply)";
    } catch (err) {
      console.error("AI API Error:", err);
      return `Unable to reach AI service. Error: ${err.message}. Ensure backend is running and has API keys set.`;
    }
  };

  // --- Prediction helpers (logic remains identical) ---
  const isPredictionQuery = (text) => {
    const lower = text.toLowerCase();
    return (
      lower.includes("predict") ||
      lower.includes("price") ||
      lower.includes("estimate") ||
      lower.includes("house price") ||
      lower.includes("value")
    );
  };

  const parsePredictionInput = (text) => {
    const updates = {};
    const lower = text.toLowerCase();
    const bed = lower.match(/(\d+)\s*(bedroom|bed)/);
    if (bed) updates.number_of_bedrooms = parseInt(bed[1]);
    const bath = lower.match(/(\d+(?:\.\d+)?)\s*(bathroom|bath)/);
    if (bath) updates.number_of_bathrooms = parseFloat(bath[1]);
    const living = lower.match(/(\d+)\s*(sq ft|square foot|living area)/);
    if (living) updates.living_area = parseInt(living[1]);
    const lot = lower.match(/(\d+)\s*(lot|lot area)/);
    if (lot) updates.lot_area = parseInt(lot[1]);
    const floors = lower.match(/(\d+(?:\.\d+)?)\s*(floor|floors)/);
    if (floors) updates.number_of_floors = parseFloat(floors[1]);
    const built = lower.match(/(built|year)\s*(\d{4})/);
    if (built) updates.Built_Year = parseInt(built[2]);
    const reno = lower.match(/(renovated|renovation)\s*(\d{4}|0)/);
    if (reno) updates.Renovation_Year = parseInt(reno[2]) || 0;
    const zip = lower.match(/(postal|zip|code)\s*(\d+)/);
    if (zip) updates.Postal_Code = parseInt(zip[2]);
    const lat = lower.match(/(lat|latitude)\s*([\d.-]+)/);
    if (lat) updates.Lattitude = parseFloat(lat[2]);
    const lon = lower.match(/(long|longitude)\s*([\d.-]+)/);
    if (lon) updates.Longitude = parseFloat(lon[2]);
    if (Object.keys(updates).length > 0) {
      setPredictionData((prev) => ({ ...prev, ...updates }));
      return true;
    }
    return false;
  };

  const callPredictionAPI = async () => {
    const essential = ["number_of_bedrooms", "number_of_bathrooms", "living_area", "lot_area", "Built_Year", "Postal_Code"];
    const collected = Object.keys(predictionData).filter((k) => essential.includes(k)).length;
    if (collected < 3) {
      return `I need a few more details (e.g., bedrooms, bathrooms, living area, lot size, built year, postal code) to estimate.`;
    }

    const requestData = {
      Date: 42600,
      number_of_bedrooms: predictionData.number_of_bedrooms ?? 3,
      number_of_bathrooms: predictionData.number_of_bathrooms ?? 2.0,
      living_area: predictionData.living_area ?? 2000,
      lot_area: predictionData.lot_area ?? 5000,
      number_of_floors: predictionData.number_of_floors ?? 1.5,
      waterfront_present: 0,
      number_of_views: 0,
      condition_of_the_house: 3,
      grade_of_the_house: 7,
      Area_of_the_house_excluding_basement: predictionData.living_area ?? 2000,
      Area_of_the_basement: 0,
      Built_Year: predictionData.Built_Year ?? 1990,
      Renovation_Year: predictionData.Renovation_Year ?? 0,
      Postal_Code: predictionData.Postal_Code ?? 122032,
      Lattitude: predictionData.Lattitude ?? 52.80,
      Longitude: predictionData.Longitude ?? -114.40,
      living_area_renov: predictionData.living_area ?? 2000,
      lot_area_renov: predictionData.lot_area ?? 5000,
      Number_of_schools_nearby: 2,
      Distance_from_the_airport: 65,
      area_category: "Medium",
    };

    try {
      const res = await fetch(`${baseUrl}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestData),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data?.detail || data?.error || JSON.stringify(data) || "Prediction failed";
        return `Prediction error: ${msg}`;
      }
      // Reset collected data after a successful prediction
      setPredictionData({});
      const formatted =
        data.predicted_price_formatted ||
        (typeof data.predicted_price === "number"
          ? data.predicted_price.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 })
          : "Prediction");
      return `🏠 **House Price Prediction:** ${formatted}\n\nModel: ${data.model_used || "model"} | Status: ${data.status || "ok"}\n\nBased on your details (${collected} features). Need another?`;
    } catch (err) {
      console.error("Prediction Error:", err);
      return `Sorry, couldn't reach the prediction service. ${err.message}. Ensure backend is running.`;
    }
  };

  // --- Voice Assistant Logic (NEW) ---
  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice input is not supported by your browser.");
      return;
    }

    // Stop recording if currently active
    if (isRecording) {
      setIsRecording(false);
      // We rely on the recognition.onend event to fully clean up
      return; 
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsRecording(true);
      setInput("Listening...");
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript); // Put the result in the input box
      setIsRecording(false);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsRecording(false);
      setInput("");
      alert(`Voice input failed. Error: ${event.error}. Check microphone access.`);
    };

    recognition.onend = () => {
      setIsRecording(false);
      // If recognition was successful, the input state is already updated.
      // If the input is not empty, automatically send the query.
      if (input !== "Listening..." && input.trim() !== "") {
        handleSend();
      }
    };

    recognition.start();
  };


  const handleSend = async () => {
    if (!input.trim() || loading || isRecording) return;
    const userText = input.trim();
    const userMsg = { user: "You", text: userText };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    
    // Try to parse prediction details and decide path
    const mentionsPrediction = isPredictionQuery(userText);
    const parsed = parsePredictionInput(userText);
    let reply;
    if (mentionsPrediction || parsed) {
      reply = await callPredictionAPI();
      // If still not enough info, fall back to assistant guidance with context
      if (reply.startsWith("I need a few more details")) {
        reply = await sendToAssistant(
          `User asked about a house price. Current collected data: ${JSON.stringify(predictionData)}. Ask 1-3 concise questions to gather the missing essentials. User said: ${userText}`
        );
      }
    } else {
      reply = await sendToAssistant(userText);
    }

    setMessages((prev) => [
      ...prev,
      {
        user: "Bot",
        text: reply,
        isPrediction: mentionsPrediction || parsed, // Highlight predictions
      },
    ]);
    setLoading(false);
  };

  // Function to toggle open/close and reset input state
  const toggleChat = () => {
      setIsOpen(!isOpen);
      if (isOpen) {
        setIsRecording(false); // Ensure recording stops when closing
      }
  };


  return (
    <>
      {/* Floating Chat Button (AISearch Icon) */}
      <button
        onClick={toggleChat}
        className="fixed bottom-6 right-6 w-14 h-14 bg-primary rounded-full shadow-2xl hover:shadow-[0_0_30px_rgba(255,214,10,0.4)] transition-all duration-300 hover:scale-110 flex items-center justify-center group z-50"
      >
        {isOpen ? <XMarkIcon className="h-6 w-6 text-black" /> : <ChatBubbleLeftRightIcon className="h-6 w-6 text-black" />}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-[320px] h-[500px] bg-accent/95 backdrop-blur rounded-2xl shadow-2xl ring-1 ring-white/10 overflow-hidden animate-in slide-in-from-bottom-2 duration-300 z-40 flex flex-col">
          
          {/* Header */}
          <div className="px-4 py-3 border-b border-white/10 space-y-1">
            <div className="flex items-center justify-between">
              <h4 className="text-white/90 font-semibold">AI Real Estate Search</h4>
              <ChatBubbleLeftRightIcon className="h-5 w-5 text-primary" />
            </div>
            <div className="text-xs text-white/70">
                Model: {DEFAULT_PROVIDER} | Tone: {DEFAULT_TONE} | Length: {DEFAULT_LENGTH}
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 max-h-full overflow-y-auto bg-dark/70 px-4 py-3 space-y-2">
            {messages.length === 0 && (
              <p className="text-sm text-white/50">Ask me anything about properties, loans, predictions, or provide details for a house price estimate.</p>
            )}
            {messages.map((msg, i) => (
              <p key={i} className={msg.user === "You" ? "text-primary" : "text-white"}>
                <strong>{msg.user}: </strong>{msg.text}
              </p>
            ))}
            {loading && (
              <p className="text-white/70 text-sm">Bot is typing…</p>
            )}
            {isRecording && (
                <p className="text-red-400 text-sm">🎤 Recording... say 'stop' or click mic to end.</p>
            )}
          </div>

          {/* Input */}
          <div className="flex items-center gap-2 p-3 bg-accent border-t border-white/10">
            <input
              type="text"
              placeholder={isRecording ? "Listening..." : "Type or speak your question..."}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleSend(); }}
              disabled={loading || isRecording}
              className="flex-1 px-3 py-2 rounded-lg bg-dark text-white placeholder-white/40 focus:outline-none focus:ring-primary/60 disabled:opacity-70"
            />
            
            {/* Voice Assistant Button (NEW) */}
            <button
              onClick={handleVoiceInput}
              disabled={loading}
              className={`px-2 py-2 rounded-lg font-semibold disabled:opacity-60 transition-colors duration-200 ${isRecording 
                ? 'bg-red-500 text-white hover:bg-red-600 animate-pulse' 
                : 'bg-indigo-500 text-white hover:bg-indigo-600'}`}
              title={isRecording ? "Stop Recording" : "Start Voice Input"}
            >
              <MicrophoneIcon className="h-5 w-5" />
            </button>

            {/* Send Button */}
            <button
              onClick={handleSend}
              disabled={loading || isRecording || !input.trim() || input === "Listening..."}
              className="px-3 py-2 rounded-lg bg-primary text-black font-semibold hover:brightness-95 disabled:opacity-60"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default AISearch;
