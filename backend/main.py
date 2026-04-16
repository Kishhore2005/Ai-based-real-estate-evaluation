from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import numpy as np
import os
import traceback
import requests
from dotenv import load_dotenv

load_dotenv()  # Load environment variables

app = FastAPI(
    title="House Price Prediction & Chat API",
    description="Predict house prices and chat using OpenAI",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # you can restrict to frontend URLs
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -----------------------------
# Load House Price Model
# -----------------------------
model_path = os.path.join("model", "house_price_model.pkl")
try:
    model = joblib.load(model_path)
    print(f"✅ House price model loaded from {model_path}")
except Exception as e:
    print(f"❌ Error loading house price model: {e}")
    model = None

# -----------------------------
# Request models
# -----------------------------
class HouseData(BaseModel):
    bedrooms: int
    bathrooms: float
    area: float
    postal_code: int
    floors: float = 1.0
    waterfront: int = 0
    views: int = 0
    condition: int = 3
    grade: int = 7
    basement_area: float = 0.0
    built_year: int = 2000
    renovation_year: int = 0
    latitude: float = 47.6062
    longitude: float = -122.3321
    lot_area: float
    schools_nearby: int = 2
    airport_distance: float = 50.0

class PredictionResponse(BaseModel):
    predicted_price: float
    status: str
    message: str

class ChatIn(BaseModel):
    system: str | None = ""
    message: str
    history: list[dict] | None = []
    provider: str | None = "openai"
    tone: str | None = "normal"
    length: str | None = "short"

# -----------------------------
# Routes
# -----------------------------
@app.get("/")
async def root():
    return {
        "message": "House Price Prediction & Chat API",
        "model_loaded": model is not None
    }

# Health check
@app.get("/health")
async def health_check():
    return {
        "status": "healthy" if model else "model_not_loaded",
        "model_loaded": model is not None
    }

# Predict house price
@app.post("/predict", response_model=PredictionResponse)
async def predict_price(house_data: HouseData):
    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded")

    try:
        # Prepare input array (order must match training)
        input_array = np.array([
            house_data.bedrooms,
            house_data.bathrooms,
            house_data.area,
            house_data.postal_code,
            house_data.floors,
            house_data.waterfront,
            house_data.views,
            house_data.condition,
            house_data.grade,
            house_data.area,           # area excluding basement
            house_data.basement_area,
            house_data.built_year,
            house_data.renovation_year,
            house_data.latitude,
            house_data.longitude,
            house_data.area,           # living_area_renov
            house_data.lot_area,       # lot_area_renov
            house_data.schools_nearby,
            house_data.airport_distance,
            0,                         # dummy feature 20
            0                          # dummy feature 21
        ]).reshape(1, -1)

        prediction = model.predict(input_array)[0]
        predicted_price = max(0, float(prediction))

        return PredictionResponse(
            predicted_price=predicted_price,
            status="success",
            message="Price predicted successfully"
        )
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

# Chat endpoint
@app.post("/chat")
async def chat(body: ChatIn):
    system = body.system or ""
    user = body.message
    hist = body.history or []

    openai_key = os.getenv("OPENAI_API_KEY")
    if not openai_key:
        return {"reply": "OPENAI_API_KEY not set on server."}

    messages = []
    if system:
        messages.append({"role": "system", "content": system})
    messages += hist
    messages.append({"role": "user", "content": user})

    try:
        r = requests.post(
            "https://api.openai.com/v1/chat/completions",
            headers={"Authorization": f"Bearer {openai_key}"},
            json={"model": "gpt-4o-mini", "messages": messages, "temperature": 0.2},
            timeout=30,
        )
        r.raise_for_status()
        return {"reply": r.json()["choices"][0]["message"]["content"]}
    except Exception as e:
        return {"reply": f"OpenAI API error: {str(e)}"}

# -----------------------------
# Run server
# -----------------------------
if __name__ == "__main__":
    import uvicorn
    print("🚀 Starting API...")
    uvicorn.run(app, host="0.0.0.0", port=8000)
