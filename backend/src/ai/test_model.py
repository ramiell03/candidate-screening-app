import joblib

model = joblib.load("models/resume_ranking_model.pkl")

print("Model loaded successfully!")
print(type(model))

import joblib

model = joblib.load(
    "models/resume_ranking_model.pkl"
)


print(
    model.n_features_in_
)