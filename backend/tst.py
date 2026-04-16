# test_model.py
import joblib
try:
    model = joblib.load('model/xgboost_optimized_model.joblib')
    print("✅ Model loaded successfully!")
except Exception as e:
    print(f"❌ Error: {e}")