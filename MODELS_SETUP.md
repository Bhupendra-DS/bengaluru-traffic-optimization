# Model Files Setup

## Important Note

The main Random Forest model (`models/rf_tuned_quick.joblib`) is **not included** in this repository because it exceeds GitHub's 100MB file size limit.

## Required Model Files

For the system to work, you need these model files in the `models/` directory:

1. ✅ `encoders.joblib` - Label encoders (included)
2. ✅ `volume_to_tti.joblib` - Volume to TTI converter (included)
3. ❌ `rf_tuned_quick.joblib` - Random Forest model (NOT included - too large)

## How to Get the Missing Model

### Option 1: Train the Model Yourself

Run the training script:
```bash
python train_two_stage.py
```

This will generate `models/rf_tuned_quick.joblib` based on your training data.

### Option 2: Use Git LFS (Large File Storage)

If you have access to the original model file:
1. Install Git LFS: `git lfs install`
2. Track the model file: `git lfs track "models/*.joblib"`
3. Add and commit the file normally

### Option 3: Download from Alternative Source

If the model was shared via:
- Google Drive
- Dropbox
- Other file sharing service

Download and place it in the `models/` directory.

## Verification

After adding the model file, verify it works:
```bash
python test_load_model.py
```

## System Behavior Without Model

The system will fail to start if `rf_tuned_quick.joblib` is missing. You'll see an error like:
```
FileNotFoundError: models/rf_tuned_quick.joblib
```

Make sure to add this file before running the application.

