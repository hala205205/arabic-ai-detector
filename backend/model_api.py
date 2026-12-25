import os
from pathlib import Path
from functools import lru_cache
from dotenv import load_dotenv
from gradio_client import Client

load_dotenv(Path(__file__).parent / ".env")

HF_SPACE_ID = os.environ["HF_SPACE_ID"]


@lru_cache(maxsize=1)
def get_ai_client():
    return Client(HF_SPACE_ID)


def classify_with_api(text):
    if not text.strip():
        raise ValueError("Text cannot be empty")

    raw_result = get_ai_client().predict(
        text=text,
        mode="AraBERT (Transformer)",
        api_name="/run"
    )

    model_result = raw_result[0]["value"]
    prediction = model_result["label"]

    score = next(
        item["confidence"]
        for item in model_result["confidences"]
        if item["label"] == prediction
    )

    return {
        "prediction": prediction,
        "score": score
    }