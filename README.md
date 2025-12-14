# Bengaluru Traffic Optimization System

An intelligent traffic prediction system that helps students in Bengaluru plan their commutes using machine learning and real-time Google Maps data. This full-stack application combines ML models trained on historical traffic data with live route information to provide accurate travel time predictions.

## 🎯 Project Overview

This system addresses the critical problem of traffic congestion in Bengaluru by providing students with AI-powered commute planning. It predicts travel times, recommends optimal departure times, and explains predictions using explainable AI techniques.

## 📋 Problem Statement

Bengaluru faces severe traffic congestion, especially during peak hours (7-10 AM). Students struggle to:
- Estimate accurate travel times
- Plan departure times to reach classes on time
- Understand traffic patterns and delays
- Make informed commute decisions

## 💡 Solution Approach

Our solution combines:
1. **Machine Learning Models**: Trained on historical traffic data to predict congestion
2. **Google Maps Integration**: Provides real-time base travel times
3. **Hybrid Prediction**: ML adjusts Google Maps estimates based on traffic patterns
4. **Explainable AI**: Provides human-readable explanations for predictions

## 🛠️ Tech Stack

### Backend
- **FastAPI** - RESTful API framework
- **Python 3.x** - Core language
- **Scikit-learn** - ML model training and inference
- **LightGBM** - Gradient boosting for traffic volume prediction
- **Pandas** - Data processing
- **Joblib** - Model serialization

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Three.js** - 3D visualizations

### ML Models
- **Random Forest** - Traffic volume prediction
- **Volume-to-TTI Converter** - Converts volume to Travel Time Index

### APIs
- **Google Maps Distance Matrix API** - Real-time route information

## 🏗️ System Architecture

```
┌─────────────────┐
│   React Frontend │
│  (User Interface)│
└────────┬─────────┘
         │
         │ HTTP/REST
         │
┌────────▼─────────┐
│   FastAPI Backend│
│  (Business Logic)│
└────────┬─────────┘
         │
    ┌────┴────┐
    │         │
┌───▼───┐  ┌──▼──────┐
│ ML    │  │ Google  │
│Models │  │ Maps API│
└───────┘  └─────────┘
```

### Data Flow

1. User inputs: Start location, destination, class time, vehicle mode
2. Frontend calls Google Maps API for base travel time
3. Frontend sends request to backend with base time
4. Backend uses ML models to predict traffic volume and TTI
5. Backend calculates adjusted travel time: `base_time × TTI`
6. Backend generates confidence score and explanations
7. Frontend displays results with visualizations

## ✨ Features

### Core Features
- **Traffic-Aware Travel Time Prediction**: Combines Google Maps with ML predictions
- **Optimal Departure Time**: Calculates when to leave to reach on time
- **Multi-Mode Support**: Car, two-wheeler, and transit options
- **Real-Time Adjustments**: Uses current traffic conditions

### Advanced Features
- **Prediction Confidence Score**: Shows reliability of predictions (0-100%)
- **Explainable AI**: Human-readable explanations of prediction factors
- **Congestion Level Detection**: Low, Moderate, High traffic classification
- **Delay Estimation**: Expected delay due to traffic
- **Route Recommendations**: Best routes based on historical data

### UI Features
- **Modern, Responsive Design**: Works on all devices
- **Interactive Visualizations**: 3D elements and animations
- **Real-Time Updates**: Live predictions as conditions change
- **Google Maps Integration**: Direct navigation links

## 🤖 ML Models Used

### Model 1: Random Forest - Traffic Volume Predictor
- **Purpose**: Predicts expected traffic volume (number of vehicles)
- **Input Features**: Location, time, weather, roadwork, historical patterns
- **Output**: Traffic volume number (e.g., 35,000 vehicles)

### Model 2: Volume-to-TTI Converter
- **Purpose**: Converts traffic volume to Travel Time Index (TTI)
- **Input**: Traffic volume from Model 1
- **Output**: TTI multiplier (1.0 = normal, 1.5 = 50% slower, 2.0 = 100% slower)

### How They Work Together

```
User Input → Feature Engineering → Model 1 (RF) → Volume
                                                      ↓
Final Travel Time ← Base Time × TTI ← TTI ← Model 2 (Volume-to-TTI)
```

**Example:**
- Google Maps base time: 18 minutes
- ML predicts TTI: 1.35 (35% slower due to traffic)
- Final prediction: 18 × 1.35 = 24.3 minutes

For detailed ML model documentation, see [ML_MODELS_EXPLANATION.md](ML_MODELS_EXPLANATION.md)

## 🗺️ Google Maps Integration

The system uses Google Maps Distance Matrix API to:
- Get base travel times (free-flow conditions)
- Provide real-time route information
- Align UI predictions with Google Maps ETAs

**Key Implementation:**
- Frontend fetches base time from Google Maps
- Backend applies ML adjustments to base time
- Result: Accurate predictions that match Google Maps expectations

## 🚀 How to Run Locally

### Prerequisites
- Python 3.8+
- Node.js 18+
- Google Maps API key (optional, system has fallbacks)

### Backend Setup

1. **Navigate to project root:**
   ```bash
   cd d:\bangalore_traffic_demo
   ```

2. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Set up environment variables:**
   Create a `.env` file in the project root:
   ```
   GOOGLE_MAPS_API_KEY=your_api_key_here
   ```

4. **Start the backend server:**
   ```bash
   cd backend
   python -m uvicorn app:app --reload --host 127.0.0.1 --port 8000
   ```

   Backend will be available at: `http://127.0.0.1:8000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend/city-navigator-ai-main/city-navigator-ai-main
   ```

2. **Install Node dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables (optional):**
   Create a `.env` file:
   ```
   VITE_GOOGLE_MAPS_API_KEY=your_api_key_here
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

   Frontend will be available at: `http://localhost:8080` (or port shown in terminal)

### Verify Installation

1. Open browser to frontend URL
2. Enter a route (e.g., Koramangala → RV College of Engineering)
3. Select class time and vehicle mode
4. Click "Get Smart Prediction"
5. View results with confidence score and explanations

## 📊 Demo Notes

### For Evaluators/Judges

**Key Highlights:**
- **Hybrid ML + Google Maps**: Combines historical patterns with real-time data
- **Explainable AI**: Shows why predictions are made
- **Confidence Scoring**: Indicates prediction reliability
- **Production-Ready**: Clean code, error handling, fallbacks

**Test Scenarios:**
1. **Morning Peak (7-10 AM)**: Should show higher TTI and delays
2. **Different Routes**: Try various start/destination combinations
3. **Vehicle Modes**: Compare car vs. two-wheeler vs. transit
4. **Confidence Scores**: Observe how confidence varies with congestion

### For Recruiters

**Technical Skills Demonstrated:**
- Full-stack development (React + FastAPI)
- Machine Learning (model training, inference, deployment)
- API integration (Google Maps)
- Software engineering best practices
- Explainable AI implementation

**Project Impact:**
- Solves real-world problem (traffic congestion)
- Ed-Tech application (helps students)
- Production-ready code quality
- Comprehensive documentation

## ⚠️ Disclaimer

**Important Notes:**
- Predictions are based on **historical traffic patterns** and **ML models trained on past data**
- Google Maps provides **real-time base travel times**, which are adjusted by ML predictions
- **Actual conditions may vary** - always check live traffic before departure
- This is a **demonstration system** for academic/portfolio purposes
- ML models are trained on specific datasets and may not generalize to all scenarios

**Data Sources:**
- Historical traffic data from Bangalore
- Google Maps Distance Matrix API for real-time routes
- Weather and roadwork data (defaulted for demo)

## 📁 Project Structure

```
bangalore_traffic_demo/
├── backend/              # FastAPI backend
│   ├── app.py           # Main API endpoints
│   ├── schemas.py       # Pydantic models
│   └── services/
│       └── predictor.py # ML model inference
├── frontend/            # React frontend
│   └── city-navigator-ai-main/
│       └── city-navigator-ai-main/
│           └── src/     # React components
├── models/              # Trained ML models
│   ├── rf_tuned_quick.joblib
│   ├── volume_to_tti.joblib
│   └── encoders.joblib
├── data/                # Training data (if included)
├── requirements.txt     # Python dependencies
└── README.md           # This file
```

## 🔧 Configuration

### Environment Variables

**Backend (.env in project root):**
```
GOOGLE_MAPS_API_KEY=your_key_here
```

**Frontend (.env in frontend/city-navigator-ai-main/city-navigator-ai-main/):**
```
VITE_GOOGLE_MAPS_API_KEY=your_key_here
```

### API Endpoints

- `GET /health` - Health check
- `POST /predict` - Get traffic prediction
  - Request: `{ start_location, destination, class_time, vehicle_mode, base_time_min }`
  - Response: `{ predicted_volume, travel_time_index, estimated_travel_time_min, delay_minutes, recommended_departure_time, confidence_score, explanation_factors }`

## 📚 Additional Documentation

- [ML Models Explanation](ML_MODELS_EXPLANATION.md) - Detailed ML model documentation
- [Google Maps API Setup](README_GOOGLE_API.md) - How to get API key
- [Frontend Environment Setup](FRONTEND_ENV_SETUP.md) - Frontend configuration

## 🤝 Contributing

This is an academic/portfolio project. Contributions and suggestions are welcome!

## 📄 License

This project is for educational and portfolio purposes.

## 👤 Author

Developed as part of an academic project demonstrating full-stack ML application development.

---

**Built with ❤️ for students in Bengaluru**

