# FpStreak - Fingerprint and Palm Print Scanner

A comprehensive mobile application and backend API for capturing, processing, and storing fingerprint and palm print scans with intelligent filename encoding.

## Overview

**FpStreak** is a full-stack biometric scanning application consisting of:
- **Frontend**: React Native Expo app for capturing biometric scans via device camera
- **Backend**: FastAPI REST API for authentication and image management

The system uses a standardized naming convention for all captured images, making them easily identifiable and retrievable based on scan type and hand information.

## Project Structure

```
FpStreak/
├── app/                          # React Native frontend (Expo)
│   ├── (tabs)/                   # Tab-based navigation
│   │   ├── _layout.tsx
│   │   ├── index.tsx            # Home screen
│   │   ├── camera.tsx           # Scanning interface
│   │   └── profile.tsx          # User profile
│   ├── _layout.tsx              # Root layout
│   ├── login.tsx                # Authentication
│   ├── modal.tsx                # Modal component
│   ├── splash.tsx               # Splash screen
│   └── README.md                # Frontend documentation
│
├── backend/                      # FastAPI backend
│   ├── main.py                  # Main API application
│   ├── fpstreak/                # Python virtual environment
│   │   ├── bin/
│   │   │   ├── python
│   │   │   ├── pip
│   │   │   └── activate
│   │   └── lib/python3.14/...
│   ├── uploaded_images/         # Storage for scanned images
│   └── README.md                # Backend documentation
│
├── components/                   # Reusable React components
├── hooks/                        # React hooks
├── constants/                    # App constants (themes, etc.)
├── assets/                       # Images and media
├── package.json                  # Node dependencies
├── tsconfig.json                 # TypeScript configuration
├── requirements.txt              # Python dependencies
└── README.md                     # This file
```

## Prerequisites

### Frontend
- **Node.js** (v16 or higher) and npm
- **Expo CLI**: Install via `npm install -g expo-cli`
- **iOS Simulator** (macOS) or **Android Emulator** or **Expo Go** app

### Backend
- **Python** (v3.10 or higher)
- **pip** (Python package manager)

## Backend Setup

### 1. Create Virtual Environment
```bash
cd backend

# Create virtual environment (or use existing fpstreak venv)
python3 -m venv fpstreak

# Activate virtual environment
source fpstreak/bin/activate  # On macOS/Linux
# or
fpstreak\Scripts\activate  # On Windows
```

### 2. Install Dependencies
```bash
pip install -r ../requirements.txt
```

### 3. Run the Server
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`

**API Documentation:**
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

### Backend Configuration
- **Upload Folder**: Modify `UPLOAD_FOLDER` in `main.py` to change where images are stored
- **CORS Settings**: Current setup allows all origins for local development

## Frontend Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Update Backend URL
In your frontend code, configure the backend API endpoint:
```
http://localhost:8000  # For local development
```

### 3. Run the App

**Start Expo:**
```bash
npm start
```

**Run on specific platform:**
```bash
npm run android    # Android emulator
npm run ios        # iOS simulator
npm run web        # Web browser
```

Or press:
- `a` for Android
- `i` for iOS
- `w` for Web
- `j` for Expo Go

## Usage

### Basic Flow

1. **Start the Backend**
   ```bash
   cd backend
   source fpstreak/bin/activate
   uvicorn main:app --reload --host 0.0.0.0
   ```

2. **Start the Frontend**
   ```bash
   npm start
   ```

3. **Login**
   - Use test credentials:
     - Username: `test` | Password: `123`
     - Username: `admin` | Password: `admin123`

4. **Capture Scans**
   - Navigate to Camera screen
   - Select scan type (palm or finger, left or right)
   - Capture image using device camera
   - Image is automatically uploaded to backend

5. **View Uploaded Images**
   - Stored in `backend/uploaded_images/` directory
   - Named according to scan type (e.g., `f_r_0_1686123456.jpg`)

### Scan Type Naming Convention

**Palm Scans:**
- Left: `p_l_<timestamp>.jpg`
- Right: `p_r_<timestamp>.jpg`

**Finger Scans:**
- Finger codes: thumb=0, index=1, middle=2, ring=3, pinky=4
- Left thumb: `f_l_0_<timestamp>.jpg`
- Right index: `f_r_1_<timestamp>.jpg`

## Dependencies

### Frontend Dependencies
```
expo~54.0.33
react@19.1.0
react-native@0.81.5
expo-router~6.0.23
expo-camera~17.0.10
axios@1.16.0
@react-navigation/bottom-tabs@7.4.0
typescript~5.9.2
```

### Backend Dependencies
```
fastapi==0.136.1
uvicorn==0.46.0
pydantic==2.13.4
python-multipart==0.0.28
```

See [requirements.txt](requirements.txt) for complete Python dependencies.

## Notes

### Important: Image Upload to Server
⚠️ **Current Status**: Images are currently stored locally on the backend server in the `uploaded_images/` directory.

**Future Integration**: Images will need to be connected to an external storage server for production use. Modifications needed:
- Update `/upload/` endpoint to send images to cloud storage (AWS S3, Google Cloud Storage, etc.)
- Implement proper authentication and authorization
- Set up CDN for image retrieval

### Configuration Options
- **Change Upload Folder Location**: Modify `UPLOAD_FOLDER` variable in `backend/main.py`
- **Alternative Upload**: Modify the `/upload/` endpoint in `backend/main.py` to upload to a remote server instead of local storage
- **Virtual Environment**: The `fpstreak` venv is included and can be relocated or recreated as needed

### Development Notes
- CORS is configured to allow all origins (suitable for local development only)
- Authentication uses dummy user store (update with real authentication for production)
- Use `uvicorn main:app --reload --host 0.0.0.0` to make API accessible from other devices on the network

## Getting Started Quick Reference

```bash
# Terminal 1: Start Backend
cd backend
source fpstreak/bin/activate
uvicorn main:app --reload --host 0.0.0.0

# Terminal 2: Start Frontend
npm start
```

Then select your device (Android/iOS/Web) in the Expo prompt.

## File Structure Reference

**Frontend**: See [app/README.md](app/README.md) for detailed frontend architecture and component flow.

**Backend**: See [backend/README.md](backend/README.md) for detailed API documentation and backend flow.


