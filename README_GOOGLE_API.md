# How to Get a Free Google Maps API Key

## Step 1: Create a Google Cloud Account
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Sign in with your Google account (or create one if needed)
3. Click "Get Started for Free" - Google gives you **$200 free credit** that lasts for 90 days

## Step 2: Create a New Project
1. Click the project dropdown at the top
2. Click "New Project"
3. Name it (e.g., "Traffic Predictor")
4. Click "Create"

## Step 3: Enable the Distance Matrix API
1. Go to [API Library](https://console.cloud.google.com/apis/library)
2. Search for "Distance Matrix API"
3. Click on it and press "Enable"

## Step 4: Create an API Key
1. Go to [Credentials](https://console.cloud.google.com/apis/credentials)
2. Click "Create Credentials" → "API Key"
3. Copy your API key (it will look like: `AIzaSy...`)

## Step 5: Restrict Your API Key (Important for Security)
1. Click on your newly created API key
2. Under "API restrictions", select "Restrict key"
3. Choose "Distance Matrix API" from the list
4. Under "Application restrictions", you can optionally restrict to specific IPs
5. Click "Save"

## Step 6: Set Up in Your Project

### Option A: Create .env file manually
1. Create a file named `.env` in the project root directory (`d:\bangalore_traffic_demo\.env`)
2. Add this line with your API key:
   ```
   GOOGLE_MAPS_API_KEY=AIzaSy...your_key_here
   ```
   Replace `AIzaSy...your_key_here` with your actual API key from Step 4.

### Option B: Use PowerShell (Windows)
```powershell
# Navigate to project root
cd d:\bangalore_traffic_demo

# Create .env file
echo "GOOGLE_MAPS_API_KEY=your_api_key_here" > .env

# Then edit .env file and replace 'your_api_key_here' with your actual key
notepad .env
```

## Step 7: Install Dependencies
Make sure `python-dotenv` is installed (it's already in requirements.txt):
```bash
pip install python-dotenv
# Or install all requirements:
pip install -r requirements.txt
```

## Step 8: Restart Your Backend
The backend will automatically load the `.env` file when it starts. Restart your backend server:
```bash
cd backend
python -m uvicorn app:app --reload --host 127.0.0.1 --port 8000
```

## Free Tier Limits
- **$200 free credit** per month (enough for ~40,000 Distance Matrix requests)
- After free credit, pricing is ~$0.005 per request
- For a traffic prediction app, the free tier should be more than enough!

## Benefits of Using Google Maps API
✅ Real-time base travel times (not hardcoded)  
✅ Accurate distance calculations  
✅ Traffic-aware routing  
✅ Better predictions that match Google Maps  

## Troubleshooting
- If you get "API key not valid" error, make sure:
  - The API key is correctly copied (no extra spaces)
  - Distance Matrix API is enabled
  - The API key restrictions allow Distance Matrix API

