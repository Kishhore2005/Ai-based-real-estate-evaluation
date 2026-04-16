# train_model.py
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from xgboost import XGBRegressor
from sklearn.metrics import r2_score, mean_squared_error
import joblib

# Load dataset
data = pd.read_csv("House Price India.csv")
data.dropna(inplace=True)

# Feature engineering
data['living area grade'] = data['living area'] * data['grade of the house']
data['bedrooms bathrooms'] = data['number of bedrooms'] * data['number of bathrooms']

# Target and features
X = data.drop(['Price', 'id', 'Date', 'Postal Code'], axis=1)
y = data['Price']

# Split into train and test
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Scale features
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

# Train model
model = XGBRegressor(
    n_estimators=300,
    max_depth=6,
    learning_rate=0.1,
    subsample=0.8,
    random_state=42
)
model.fit(X_train_scaled, y_train)

# Predict on test
y_pred = model.predict(X_test_scaled)

# Evaluation metrics
r2 = r2_score(y_test, y_pred)
mse = mean_squared_error(y_test, y_pred)
rmse = np.sqrt(mse)

print(f"R² Score: {r2:.4f}")
print(f"MSE: {mse:.2f}")
print(f"RMSE: {rmse:.2f}")

# Save model, scaler, and feature names
joblib.dump(model, "model/house_price_model.pkl")
joblib.dump(scaler, "model/scaler.pkl")
joblib.dump(list(X.columns), "model/feature_names.pkl")

print("Model, scaler, and feature names saved successfully.")