import pandas as pd
import pickle
from pathlib import Path


# Project paths
BASE_DIR = Path(__file__).resolve().parent

DATA_PATH = BASE_DIR / "cleaned_prices.csv"
MODEL_PATH = BASE_DIR / "agri_price_model.pkl"


print("Loading cleaned dataset...")

df = pd.read_csv(DATA_PATH)

print("Dataset shape:", df.shape)


# Clean important columns
df = df.dropna(
    subset=["commodity", "market", "modal_price", "date"]
)

df["modal_price"] = pd.to_numeric(
    df["modal_price"], errors="coerce"
)

df["date"] = pd.to_datetime(
    df["date"], errors="coerce"
)

df = df.dropna(
    subset=["modal_price", "date"]
)

df = df[df["modal_price"] > 0]

df = df.sort_values("date")


print("Preparing training and testing data...")


# Split chronologically: older data for training,
# newer data for testing
split_index = int(len(df) * 0.8)

train = df.iloc[:split_index].copy()
test = df.iloc[split_index:].copy()

print("Training rows:", len(train))
print("Testing rows:", len(test))


print("Training price model...")


# Learn average price for each crop-market combination
market_prices = (
    train.groupby(["commodity", "market"])["modal_price"]
    .mean()
    .reset_index()
)

# Learn average price for each crop
crop_prices = (
    train.groupby("commodity")["modal_price"]
    .mean()
    .reset_index()
)


# Overall average price
overall_average = train["modal_price"].mean()


print("Making predictions...")


# Match test rows with learned crop-market averages
test = test.merge(
    market_prices,
    on=["commodity", "market"],
    how="left",
    suffixes=("", "_predicted")
)

# If market is unknown, use crop average
test = test.merge(
    crop_prices,
    on="commodity",
    how="left",
    suffixes=("", "_crop")
)

test["prediction"] = test["modal_price_predicted"]

test["prediction"] = test["prediction"].fillna(
    test["modal_price_crop"]
)

# If crop is also unknown, use overall average
test["prediction"] = test["prediction"].fillna(
    overall_average
)


# Evaluate model
actual = test["modal_price"]
predicted = test["prediction"]

mae = (actual - predicted).abs().mean()

print("\nModel evaluation")
print("----------------------")
print("Mean Absolute Error:", round(mae, 2))


# Save the trained model
model_data = {
    "market_prices": market_prices,
    "crop_prices": crop_prices,
    "overall_average": overall_average
}

with open(MODEL_PATH, "wb") as file:
    pickle.dump(model_data, file)


print("\nModel saved successfully!")
print("Saved at:", MODEL_PATH)