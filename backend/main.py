from fastapi import FastAPI, File, Form, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import time
import os

# uvicorn main:app --reload --host 0.0.0.0

app = FastAPI(title="FpStreak Backend")

# ── CORS (allow all origins for local dev) ──────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Dummy user store ─────────────────────────────────────────────────────────
DUMMY_USERS = {
    "test": "123",
    "admin":     "admin123",
}

# ── Upload folder ────────────────────────────────────────────────────────────
UPLOAD_FOLDER = "uploaded_images"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


# ── Models ───────────────────────────────────────────────────────────────────
class LoginRequest(BaseModel):
    username: str
    password: str


# ── Routes ───────────────────────────────────────────────────────────────────
@app.get("/")
def read_root():
    return {"message": "FpStreak backend is running!"}


@app.post("/login/")
def login(request: LoginRequest):
    user = DUMMY_USERS.get(request.username)
    if user and user == request.password:
        return {
            "success": True,
            "message": "Login successful!",
            "username": request.username,
        }
    raise HTTPException(status_code=401, detail="Invalid username or password")


@app.post("/upload/")
async def upload_image(file: UploadFile = File(...), scan_type: str = Form("capture")):
    # Parse scan_type: "palm_left", "palm_right", "finger_left_thumb", etc.
    parts = scan_type.split("_")
    
    # Finger to digit code mapping
    FINGER_CODES = {
        "thumb": "0",
        "index": "1",
        "middle": "2",
        "ring": "3",
        "pinky": "4",
    }
    
    # Default values
    type_prefix = "f"
    hand_prefix = "l"
    finger_code = ""
    
    if len(parts) >= 2:
        scan_class = parts[0]  # "palm" or "finger"
        hand = parts[1]  # "left" or "right"
        
        type_prefix = "p" if scan_class == "palm" else "f"
        hand_prefix = "l" if hand == "left" else "r"
        
        # For finger scans, extract the finger name and convert to code
        if scan_class == "finger" and len(parts) >= 3:
            finger_name = parts[2]  # "thumb", "index", etc.
            finger_code = f"_{FINGER_CODES.get(finger_name, '0')}"
    
    # Build filename: <f/p>_<l/r>_<digit_code (only for finger)>_timestamp
    ext = os.path.splitext(file.filename or "")[-1] or ".jpg"
    timestamp = int(time.time())
    
    if finger_code:
        filename = f"{type_prefix}_{hand_prefix}{finger_code}_{timestamp}{ext}"
    else:
        filename = f"{type_prefix}_{hand_prefix}_{timestamp}{ext}"
    
    file_location = os.path.join(UPLOAD_FOLDER, filename)

    with open(file_location, "wb") as f:
        f.write(await file.read())

    return {
        "success": True,
        "info": f"File saved as '{filename}'",
        "path": file_location,
    }