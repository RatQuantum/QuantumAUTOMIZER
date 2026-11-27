"""The free local AI: Ollama on D:\\QuantumReels\\ollama with a small vision model (gemma3:4b fits the GTX 1060)."""
import base64
import json
import os
import subprocess
import time
from pathlib import Path

from common import ApiError, http, log

OLLAMA_DIR = Path(os.environ.get("OLLAMA_DIR", r"D:\QuantumReels\ollama"))
MODELS_DIR = OLLAMA_DIR / "models"
HOST = "http://127.0.0.1:11434"
MODEL = os.environ.get("AUTOPILOT_LLM", "gemma3:4b")


def up():
    try:
        return http("GET", f"{HOST}/api/version", retries=1, timeout=3).status_code == 200
    except ApiError:
        return False


def ensure_server():
    if up():
        return
    exe = OLLAMA_DIR / "ollama.exe"
    if not exe.exists():
        raise ApiError(f"Ollama is not installed at {exe}")
    env = {**os.environ, "OLLAMA_MODELS": str(MODELS_DIR), "OLLAMA_HOST": "127.0.0.1:11434"}
    flags = 0x00000008 | 0x00000200 if os.name == "nt" else 0   # DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP
    subprocess.Popen([str(exe), "serve"], env=env, creationflags=flags, stdout=subprocess.DEVNULL,
                     stderr=subprocess.DEVNULL, cwd=str(OLLAMA_DIR))
    for _ in range(60):
        if up():
            return
        time.sleep(1)
    raise ApiError("Ollama did not start")


def ensure_model(model=MODEL):
    ensure_server()
    tags = http("GET", f"{HOST}/api/tags").json().get("models", [])
    if any(t["name"] == model or t["name"] == model + ":latest" for t in tags):
        return
    log(f"llm: downloading {model} (one time)")
    r = http("POST", f"{HOST}/api/pull", json={"model": model, "stream": False}, timeout=7200)
    if r.status_code >= 400:
        raise ApiError(f"could not download {model}: {r.text[:200]}")


def chat_json(system, prompt, images=(), schema=None, model=MODEL, temperature=0.6):
    """One chat turn that must answer in JSON. images: paths to jpg/png."""
    ensure_model(model)
    msg = {"role": "user", "content": prompt}
    if images:
        msg["images"] = [base64.b64encode(Path(p).read_bytes()).decode() for p in images]
    body = {"model": model, "stream": False, "format": schema or "json",
            "messages": [{"role": "system", "content": system}, msg],
            "options": {"temperature": temperature, "num_ctx": 8192}}
    r = http("POST", f"{HOST}/api/chat", json=body, timeout=900)
    if r.status_code >= 400:
        raise ApiError(f"local AI failed: {r.text[:300]}")
    text = r.json().get("message", {}).get("content", "")
    try:
        return json.loads(text)
    except ValueError:
        start, end = text.find("{"), text.rfind("}")
        if start >= 0 and end > start:
            return json.loads(text[start:end + 1])
        raise ApiError(f"local AI did not return JSON: {text[:200]}")
