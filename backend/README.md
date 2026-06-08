# FpStreak Backend

## Overview
The backend is a FastAPI-based REST API server that handles user authentication and fingerprint/palm print image uploads. It provides endpoints for login and image storage with intelligent filename encoding.

## Backend Flow

### 1. **Server Initialization**
- FastAPI app created with title "FpStreak Backend"
- CORS middleware configured to allow requests from all origins (suitable for local development)
- Upload folder (`uploaded_images/`) created if it doesn't exist

### 2. **Authentication Flow** - `POST /login/`
- Client sends username and password
- Server validates against dummy user store
- Returns success response with username on valid credentials
- Returns 401 error on invalid credentials

**Dummy Credentials:**
- Username: `test` | Password: `123`
- Username: `admin` | Password: `admin123`

### 3. **Image Upload Flow** - `POST /upload/`
- Client submits image file and scan type
- Scan type parsed to determine:
  - Scan class: `palm` or `finger`
  - Hand: `left` or `right`
  - Finger name (if applicable): `thumb`, `index`, `middle`, `ring`, `pinky`
- **Filename encoding scheme:**
  - For palm scans: `p_<l|r>_<timestamp>.<ext>`
  - For finger scans: `f_<l|r>_<finger_code>_<timestamp>.<ext>`
  - Finger codes: thumb=0, index=1, middle=2, ring=3, pinky=4

**Example filenames:**
- Palm left: `p_l_1686123456.jpg`
- Finger right thumb: `f_r_0_1686123456.jpg`
- Finger left index: `f_l_1_1686123456.jpg`

### 4. **File Storage**
- Images stored in `UPLOAD_FOLDER` directory (default: `uploaded_images/`)
- Folder location can be modified in `main.py`
- Alternative: Modify code to upload to external server instead of local storage

## API Endpoints

### `GET /`
Welcome message indicating server is running.

**Response:**
```json
{
  "message": "FpStreak backend is running!"
}
```

### `POST /login/`
Authenticate user with credentials.

**Request:**
```json
{
  "username": "test",
  "password": "123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful!",
  "username": "test"
}
```

**Error Response (401):**
```json
{
  "detail": "Invalid username or password"
}
```

### `POST /upload/`
Upload fingerprint or palm print scan image.

**Request:**
- Form data with:
  - `file`: Image file (required)
  - `scan_type`: Type of scan (optional, default: "capture")
    - Format: `<palm|finger>_<left|right>[_<finger_name>]`
    - Examples: `palm_left`, `finger_right_thumb`

**Response:**
```json
{
  "success": true,
  "info": "File saved as 'f_r_0_1686123456.jpg'",
  "path": "uploaded_images/f_r_0_1686123456.jpg"
}
```

## Key Technologies
- **FastAPI** - Modern web framework for building APIs
- **Uvicorn** - ASGI server for running FastAPI
- **Pydantic** - Data validation using Python type hints
- **Python Multipart** - Handling multipart form data
- **CORS Middleware** - Cross-origin resource sharing

## Directory Structure
```
backend/
├── main.py              # Main FastAPI application
├── README.md            # This file
├── fpstreak/            # Python virtual environment
│   └── bin/
│       ├── python       # Python interpreter
│       ├── pip          # Package manager
│       ├── uvicorn      # ASGI server
│       └── activate     # Virtual environment activation
└── uploaded_images/     # Directory where scanned images are stored
```

## Configuration

### Changing Upload Folder Location
Edit `main.py` and modify the `UPLOAD_FOLDER` variable:
```python
UPLOAD_FOLDER = "path/to/your/folder"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
```

### Uploading to Remote Server
Instead of local storage, modify the `/upload/` endpoint to send files to an external server using requests or your preferred HTTP library.

## Running the Server

### Using Virtual Environment (Recommended)
```bash
# Activate virtual environment
source backend/fpstreak/bin/activate

# Run server with reload
uvicorn main:app --reload

# Or run on specific host/port
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Interactive API Documentation
After starting the server, visit:
- **Swagger UI**: `http://127.0.0.1:8000/docs`
- **ReDoc**: `http://127.0.0.1:8000/redoc`

## Notes
- Currently uses dummy user authentication for testing
- CORS is set to allow all origins (suitable for local development only)
- Images are currently stored locally; server integration pending
- Virtual environment location can be changed by modifying `UPLOAD_FOLDER` or reconfiguring the server setup