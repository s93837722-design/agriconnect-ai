import os
import pickle
import time
from pathlib import Path

from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException
from google import genai
from pydantic import BaseModel

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR.parent / "ml" / "agri_price_model.pkl"
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")

with open(MODEL_PATH, "rb") as file:
    _data = pickle.load(file)

market_prices = _data["market_prices"]
crop_prices = _data["crop_prices"]
SUPPORTED_CROPS = sorted(crop_prices["commodity"].unique())

router = APIRouter()


class AgentRequest(BaseModel):
    question: str
    market: str | None = None


def build_price_context(question: str, market: str | None):
    found = []
    for crop in SUPPORTED_CROPS:
        if crop.lower() in question.lower():
            avg = float(
                crop_prices[crop_prices["commodity"] == crop].iloc[0]["modal_price"]
            )
            item = {"crop": crop, "average_price": round(avg, 2)}
            if market:
                match = market_prices[
                    (market_prices["commodity"] == crop)
                    & (market_prices["market"].str.lower() == market.strip().lower())
                ]
                if not match.empty:
                    item["market"] = market
                    item["market_price"] = round(float(match.iloc[0]["modal_price"]), 2)
            found.append(item)
    return found


@router.post("/agent")
def agent(req: AgentRequest):
    question = req.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question is required")

    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY is not set")

    price_data = build_price_context(question, req.market)

    prompt = (
        "You are an agricultural assistant for Indian farmers. "
        "Answer clearly in 3-5 short sentences. "
        "For prices, use ONLY the price data below (rupees per quintal, "
        "historical averages, not forecasts). "
        "If no price data is given, do not invent prices; say that price data "
        f"is only available for: {', '.join(SUPPORTED_CROPS)}. "
        "You may still give general farming advice.\n\n"
        f"Price data: {price_data}\n\n"
        f"Farmer's question: {question}"
    )

    client = genai.Client(api_key=api_key)
    models_to_try = [GEMINI_MODEL, "gemini-3.8-flash", "gemini-3.5-flash-lite"]
    last_error = None
    for model_name in dict.fromkeys(models_to_try):
        for attempt in range(2):
            try:
                response = client.models.generate_content(
                    model=model_name, contents=prompt
                )
                return {
                    "answer": response.text,
                    "price_data_used": price_data,
                    "model_used": model_name,
                }
            except Exception as error:
                last_error = error
                if "503" in str(error) or "UNAVAILABLE" in str(error):
                    time.sleep(2)
                    continue
                break

    raise HTTPException(status_code=502, detail=f"AI service error: {last_error}")