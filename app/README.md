# FpStreak Frontend

## Overview
The frontend is a React Native application built with Expo and TypeScript. It provides a user interface for capturing fingerprint and palm print scans through the device camera.

## Frontend Flow

### 1. **Splash Screen** (`splash.tsx`)
- Initial screen shown when the app starts
- Displays branding and loading state

### 2. **Login Screen** (`login.tsx`)
- User authentication interface
- Accepts username and password
- Communicates with backend `/login/` endpoint
- On successful login, user is directed to the main app

### 3. **Camera Module** (`camera.tsx`) - Located in `(tabs)/`
- Main scanning interface
- Captures images for fingerprint/palm print scans
- Allows selection of scan type:
  - Palm scans (left/right)
  - Finger scans (thumb, index, middle, ring, pinky on left/right)
- Sends captured images to backend `/upload/` endpoint
- Displays upload status to user

### 4. **Profile Screen** (`profile.tsx`) - Located in `(tabs)/`
- User profile information display
- Settings and user details management

### 5. **Home Screen** (`index.tsx`) - Located in `(tabs)/`
- Dashboard or home interface
- Navigation hub for the application

### 6. **Tab Navigation** (`(tabs)/_layout.tsx`)
- Manages bottom tab navigation
- Routes between Camera, Profile, and Home screens

### 7. **App Layout** (`_layout.tsx`)
- Root layout component
- Manages global app structure
- Handles navigation stack

### 8. **Modal** (`modal.tsx`)
- Reusable modal component for dialogs and popups

## Key Technologies
- **React Native** - Cross-platform mobile framework
- **Expo** - Development and deployment platform
- **TypeScript** - Type-safe JavaScript
- **Expo Router** - File-based routing
- **Axios** - HTTP client for API calls
- **Expo Camera** - Camera access and image capture

## Directory Structure
```
app/
├── (tabs)/              # Tab-based navigation screens
│   ├── _layout.tsx      # Tab navigation layout
│   ├── index.tsx        # Home screen
│   ├── camera.tsx       # Camera/scanning screen
│   └── profile.tsx      # User profile screen
├── _layout.tsx          # Root app layout
├── login.tsx            # Login screen
├── modal.tsx            # Modal component
└── splash.tsx           # Splash/loading screen
```

## Data Flow
1. User logs in via login screen
2. Credentials sent to backend `/login/` endpoint
3. On success, user accesses camera screen
4. Camera captures image for selected scan type
5. Image uploaded to backend `/upload/` endpoint
6. Backend processes and stores image with standardized filename
7. Upload confirmation displayed to user

## API Integration
The frontend communicates with the backend through HTTP requests:
- **Login**: `POST /login/` - Authenticate user
- **Upload**: `POST /upload/` - Upload captured fingerprint/palm images

Headers and configuration are managed through axios instance setup.

## Configuration

### Backend URL Setup
The frontend needs to know where the backend API is located. This is configured through the `BACKEND_URL` variable.

**Default Configuration:**
```
BACKEND_URL = "http://localhost:8000"  # Local development
```

**Setting BACKEND_URL for Different Environments:**

1. **Local Development** (on same machine)
   ```
   BACKEND_URL = "http://localhost:8000"
   ```

2. **Local Network Development** (mobile device on same network)
   ```
   BACKEND_URL = "http://<your-machine-ip>:8000"
   ```
   Example: `http://192.168.1.100:8000`
   
   To find your machine IP:
   - **macOS/Linux**: `ifconfig | grep "inet " | grep -v 127.0.0.1`
   - **Windows**: `ipconfig`

3. **Production**
   ```
   BACKEND_URL = "https://api.yourdomain.com"
   ```

**How to Update BACKEND_URL:**

The `BACKEND_URL` should be defined in your axios configuration or environment files. Typically, you would:

1. Create an `api.ts` or `config.ts` file:
   ```typescript
   export const BACKEND_URL = "http://localhost:8000";
   ```

2. Use it in axios calls:
   ```typescript
   import axios from 'axios';
   import { BACKEND_URL } from './config';

   const api = axios.create({
     baseURL: BACKEND_URL,
   });

   // Usage:
   api.post('/login/', loginData);
   api.post('/upload/', formData);
   ```

3. Or set it as an environment variable in `.env`:
   ```
   EXPO_PUBLIC_BACKEND_URL=http://localhost:8000
   ```

   Then access it:
   ```typescript
   const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;
   ```

**Important Notes:**
- For Expo development, use `EXPO_PUBLIC_` prefix for environment variables to make them accessible
- When testing on a physical device, use the machine's local IP address, not `localhost`
- Ensure the backend server is running before making API calls
- For iOS simulator: `localhost:8000` works directly
- For Android emulator: Use `10.0.2.2:8000` (instead of `localhost`)

