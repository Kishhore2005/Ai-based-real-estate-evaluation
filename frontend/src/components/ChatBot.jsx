import React, { useMemo, useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { ChatBubbleLeftRightIcon, XMarkIcon, MicrophoneIcon, SpeakerWaveIcon } from "@heroicons/react/24/outline";

const Chatbot = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [predictionData, setPredictionData] = useState({});
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const recognitionRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);

  const baseUrl = useMemo(() => (import.meta?.env?.VITE_API_URL || "http://localhost:8000"), []);

  // Initialize Speech Recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  // Voice Input Handler
  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  // Voice Output Handler
  const speak = (text) => {
    if (synthRef.current) {
      // Cancel any ongoing speech
      synthRef.current.cancel();
      
      // Remove markdown and special characters for better speech
      const cleanText = text
        .replace(/[*_~`#]/g, '')
        .replace(/\n/g, ' ')
        .replace(/🏠|💰|📍/g, '');
      
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      synthRef.current.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsSpeaking(false);
    }
  };

  const isRelevantQuery = (text) => {
    const lower = text.toLowerCase().trim();
    const greetingKeywords = ["hi", "hello", "helo", "hey"];
    const realEstateKeywords = [
      "house", "home", "property", "real estate", "price", "estimate", "predict", "value",
      "bedroom", "bathroom", "living area", "lot", "floor", "built", "renovation",
      "postal code", "zip", "latitude", "longitude", "canada", "usa", "city", "neighborhood",
      "mortgage", "loan", "rent", "rental", "investment", "market", "buy", "sell", "best", "near"
    ];
    return greetingKeywords.includes(lower) || realEstateKeywords.some((keyword) => lower.includes(keyword));
  };

  const sendToAssistant = async (userText) => {
    const lowerText = userText.toLowerCase().trim();
    const greetingKeywords = ["hi", "hello", "helo", "hey"];
    if (greetingKeywords.includes(lowerText)) {
      return "Hi! I'm your Real Estate AI Assistant, here to help with house, property, or location questions in Canada and the USA. What's on your mind?";
    }

    if (!isRelevantQuery(userText)) {
      return "Sorry, I'm here to help with house, real estate, or place-related questions in Canada or the USA. Try asking about properties, prices, or locations!";
    }

    const systemPrompt = `
      You are a friendly Real Estate AI Assistant, focused exclusively on house, real estate, and place-related queries in Canada and the USA. 
      Help users estimate house prices, explain real estate factors, or provide information about properties and locations. 
      If the user provides vague queries (e.g., "best houses near Canada"), respond helpfully by asking for specific details like city, region, or property features in a friendly tone. 
      If they provide structured details (bedrooms, bathrooms, living area, lot area, floors, waterfront, views, condition, grade, built year, renovation year, postal code, latitude, longitude, schools nearby, distance from airport, date, area category), summarize them and produce a reasoned estimate if possible. 
      If exact model prediction is required, guide them to provide missing fields succinctly. 
      Do NOT respond to questions unrelated to real estate, houses, or places (e.g., politics, food, or general knowledge). Instead, politely decline and prompt for a relevant question. 
      Keep responses engaging, concise, and specific to Canada or the USA.
    `;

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

  const handleSend = async (autoSpeak = false) => {
    if (!input.trim() || loading) return;
    const userText = input.trim();
    const userMsg = { user: "You", text: userText };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    const mentionsPrediction = isPredictionQuery(userText);
    const parsed = parsePredictionInput(userText);
    let reply;
    if (mentionsPrediction || parsed) {
      reply = await callPredictionAPI();
      if (reply.startsWith("I need a few more details")) {
        reply = await sendToAssistant(
          `User asked about a house price in Canada or the USA. Current collected data: ${JSON.stringify(predictionData)}. Ask 1-3 concise questions to gather the missing essentials in a friendly tone. User said: ${userText}`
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
        isPrediction: mentionsPrediction || parsed,
      },
    ]);
    setLoading(false);
    
    // Auto-speak the reply if triggered by voice
    if (autoSpeak) {
      speak(reply);
    }
  };

  const handleVoiceInput = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleVoiceSend = async () => {
    if (input.trim()) {
      await handleSend(true); // true = auto-speak response
    }
  };

  // Animation variants
  const buttonVariants = {
    hover: { scale: 1.1, transition: { duration: 0.2 } },
    tap: { scale: 0.95 },
  };

  const chatVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
  };

  return (
    <>
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-yellow-400 rounded-full shadow-2xl hover:shadow-[0_0_30px_rgba(255,214,10,0.4)] transition-all duration-300 flex items-center justify-center group z-50"
        variants={buttonVariants}
        whileHover="hover"
        whileTap="tap"
      >
        {isOpen ? <XMarkIcon className="h-6 w-6 text-black" /> : <ChatBubbleLeftRightIcon className="h-6 w-6 text-black" />}
      </motion.button>

      {isOpen && (
        <motion.div
          className="fixed bottom-24 right-6 w-[420px] h-[600px] bg-gradient-to-br from-gray-900 to-black rounded-2xl shadow-2xl ring-1 ring-yellow-500/20 backdrop-blur-xl overflow-hidden z-40 flex flex-col"
          variants={chatVariants}
          initial="hidden"
          animate="visible"
        >
          <div className="px-4 py-3 border-b border-yellow-500/20 flex items-center justify-between">
            <h4 className="text-yellow-400 font-semibold">Real Estate AI Assistant</h4>
            <div className="flex items-center gap-2">
              {isSpeaking && (
                <motion.button
                  onClick={stopSpeaking}
                  className="p-1 rounded-full bg-red-500/20 hover:bg-red-500/30"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ repeat: Infinity, duration: 1 }}
                >
                  <SpeakerWaveIcon className="h-4 w-4 text-red-400" />
                </motion.button>
              )}
              <ChatBubbleLeftRightIcon className="h-5 w-5 text-yellow-400" />
            </div>
          </div>
          <div className="flex-1 max-h-full overflow-y-auto bg-black/70 px-4 py-3 space-y-2">
            {messages.length === 0 && (
              <p className="text-sm text-yellow-400/50">
                Ask me about properties, house prices, or real estate in Canada or the USA! 🎤 Try voice input!
              </p>
            )}
            {messages.map((msg, i) => (
              <p key={i} className={msg.user === "You" ? "text-yellow-400" : "text-yellow-200"}>
                <strong>{msg.user}: </strong>{msg.text}
              </p>
            ))}
            {loading && (
              <p className="text-yellow-400/70 text-sm">Bot is typing…</p>
            )}
            {isListening && (
              <motion.p 
                className="text-red-400 text-sm flex items-center gap-2"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              >
                <MicrophoneIcon className="h-4 w-4" />
                Listening...
              </motion.p>
            )}
          </div>
          <div className="flex items-center gap-2 p-3 bg-gradient-to-br from-gray-900 to-black border-t border-yellow-500/20">
            <motion.button
              onClick={handleVoiceInput}
              className={`p-2 rounded-lg ${isListening ? 'bg-red-500 animate-pulse' : 'bg-yellow-400/20'} hover:bg-yellow-400/30 transition-colors`}
              variants={buttonVariants}
              whileHover="hover"
              whileTap="tap"
            >
              <MicrophoneIcon className={`h-5 w-5 ${isListening ? 'text-white' : 'text-yellow-400'}`} />
            </motion.button>
            <input
              type="text"
              placeholder="Ask about houses or places..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleSend(false); }}
              className="flex-1 px-3 py-2 rounded-lg bg-black text-yellow-400 placeholder-yellow-400/40 focus:outline-none focus:ring-yellow-400/60 border-2 border-yellow-400"
            />
            <motion.button
              onClick={() => handleSend(false)}
              disabled={loading}
              className="px-3 py-2 rounded-lg bg-yellow-400 text-black font-semibold hover:brightness-95 disabled:opacity-60"
              variants={buttonVariants}
              whileHover="hover"
              whileTap="tap"
            >
              {loading ? 'Sending…' : 'Send'}
            </motion.button>
          </div>
        </motion.div>
      )}
    </>
  );
};

export default Chatbot;