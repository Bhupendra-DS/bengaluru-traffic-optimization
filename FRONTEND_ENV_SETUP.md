# Frontend Google Maps API Key Setup (Optional)

## Why This Message Appears

The frontend tries to call Google Maps API directly, but it needs its own API key in a `.env` file. However, **this is optional** - the backend already handles Google Maps, so the system works fine without it.

## Option 1: Let Backend Handle It (Recommended - Already Working)

✅ **Current Setup**: Backend calculates base time using Google Maps API
- Backend uses `GOOGLE_MAPS_API_KEY` from root `.env` file
- More secure (API key stays on server)
- Already working - no action needed!

## Option 2: Frontend Also Calls Google Maps (Optional)

If you want the frontend to also call Google Maps directly:

### Step 1: Create Frontend .env File

Create a file named `.env` in:
```
frontend/city-navigator-ai-main/city-navigator-ai-main/.env
```

### Step 2: Add API Key

Add this line (use the SAME API key as backend):
```
VITE_GOOGLE_MAPS_API_KEY=AIzaSyYourActualKeyHere
```

**Important Notes:**
- Must start with `VITE_` prefix (Vite requirement)
- Use the SAME API key from your root `.env` file
- No quotes around the key
- No spaces around the `=`

### Step 3: Restart Frontend Dev Server

After creating `.env`:
1. Stop the frontend server (Ctrl+C)
2. Restart it: `npm run dev`

### Step 4: Verify

Check browser console - you should see:
```
[Google Maps] ✅ Base time: XX.XX min
```

Instead of:
```
[Google Maps] Frontend API key not found...
```

## Security Note

⚠️ **Warning**: If you add the API key to frontend `.env`, it will be exposed in the browser. To prevent abuse:
1. Restrict the API key in Google Cloud Console
2. Add HTTP referrer restrictions
3. Set usage quotas

## Recommendation

**For presentation/demo**: Option 1 (backend handles it) is simpler and more secure. The console message is harmless and the system works perfectly.

