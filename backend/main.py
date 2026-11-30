import pickle
from pathlib import Path

import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware


# Project paths
BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR.parent / "ml" / "agri_price_model.pkl"


# Create API
app = FastAPI(title="AgriConnect AI API")
from agent import router as agent_router
app.include_router(agent_router)


# Allow frontend to connect during development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Load trained model
with open(MODEL_PATH, "rb") as file:
    model_data = pickle.load(file)

market_prices = model_data["market_prices"]
crop_prices = model_data["crop_prices"]
overall_average = float(model_data["overall_average"])


@app.get("/")
def home():
    return {
        "message": "AgriConnect AI Backend is running!"
    }


SUPPORTED_CROPS = sorted(crop_prices["commodity"].unique())


@app.get("/commodities")
def commodities():
    return {"commodities": SUPPORTED_CROPS}


@app.get("/markets")
def markets(commodity: str | None = None):
    df = market_prices
    if commodity:
        df = df[df["commodity"].str.lower() == commodity.strip().lower()]
    return {"markets": sorted(df["market"].unique())}


@app.get("/forecast")
def forecast(commodity: str, market: str):
    commodity = commodity.strip()
    market = market.strip()

    if not commodity or not market:
        raise HTTPException(
            status_code=400,
            detail="Commodity and market are required"
        )

    crop_match = crop_prices[
        crop_prices["commodity"].str.lower() == commodity.lower()
    ]

    if crop_match.empty:
        raise HTTPException(
            status_code=404,
            detail=f"No price data for '{commodity}'. "
                   f"Supported crops: {', '.join(SUPPORTED_CROPS)}"
        )

    market_match = market_prices[
        (market_prices["commodity"].str.lower() == commodity.lower())
        &
        (market_prices["market"].str.lower() == market.lower())
    ]

    if not market_match.empty:
        predicted_price = float(market_match.iloc[0]["modal_price"])
        method = "crop_market_average"
    else:
        predicted_price = float(crop_match.iloc[0]["modal_price"])
        method = "crop_average"

    return {
        "commodity": commodity,
        "market": market,
        "predicted_price": round(predicted_price, 2),
        "method": method,
        "note": "Historical average price estimate, not a 7-day trend forecast."
    }