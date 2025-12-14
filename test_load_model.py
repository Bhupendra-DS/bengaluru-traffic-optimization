import os, joblib, traceback

path = os.path.join("artifacts", "rf_tuned_quick.joblib")
print("CWD:", os.getcwd())
print("Path exists:", os.path.exists(path))
print("File size (bytes):", os.path.getsize(path) if os.path.exists(path) else "N/A")

try:
    m = joblib.load(path)
    print("Loaded model type:", type(m))
    # if sklearn model, print a tiny summary
    try:
        import sklearn
        print("sklearn version:", sklearn.__version__)
    except Exception:
        pass
except Exception as e:
    print("Exception while loading model:")
    traceback.print_exc()
