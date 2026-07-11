import re
import joblib
import numpy as np
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity

# ==========================
# Load AI Models
# ==========================

model = joblib.load("Models/resume_ranking_model.pkl")
education_encoder = joblib.load("Models/education_encoder.pkl")
job_encoder = joblib.load("Models/job_encoder.pkl")
encoder = SentenceTransformer("all-MiniLM-L6-v2")

# ==========================
# Production Mapping
# ==========================

LABEL_MAP = {
    "education": {
        "Bachelor's Degree": "Bachelor's",
        "Master's Degree": "Master's",
    },
    "job_title": {
        "Backend Developer": "Software Engineer",
        "Frontend Developer": "Software Engineer",
        "Full Stack Developer": "Software Engineer",
        "Data Scientist": "Data Analyst",
    },
}

# ==========================
# Skill Dictionary
# ==========================

KNOWN_SKILLS = {
    "python",
    "java",
    "javascript",
    "typescript",
    "react",
    "angular",
    "vue",
    "nestjs",
    "node",
    "nodejs",
    "express",
    "fastapi",
    "django",
    "spring",
    "mysql",
    "postgresql",
    "mongodb",
    "sql",
    "docker",
    "kubernetes",
    "git",
    "github",
    "aws",
    "azure",
    "gcp",
    "linux",
    "tensorflow",
    "pytorch",
    "machine learning",
    "deep learning",
    "nlp",
    "opencv",
    "rest",
    "graphql",
    "redis",
    "prisma",
    "flutter",
    "react native",
    "html",
    "css",
    "bootstrap",
}

# ==========================
# Recruiter Insight
# ==========================

def get_recruitment_insight(score):
    if score >= 80:
        return (
            "Strong Match",
            "Highly recommended for immediate interview",
        )
    elif score >= 60:
        return (
            "Good Match",
            "Strong candidate, proceed to screening",
        )
    elif score >= 40:
        return (
            "Average Match",
            "Shortlist with caution; verify specific skills",
        )
    else:
        return (
            "Low Match",
            "Not a fit based on current requirements",
        )


# ==========================
# Helper Functions
# ==========================

def extract_skills(text):
    text = text.lower()

    skills = []

    for skill in KNOWN_SKILLS:
        if skill in text:
            skills.append(skill)

    return sorted(list(set(skills)))


def extract_required_experience(job_description):
    """
    Finds values like:
    3 years
    5+ years
    minimum 2 years
    """

    matches = re.findall(r"(\d+)\s*\+?\s*years?", job_description.lower())

    if matches:
        return max(map(int, matches))

    return 0


# ==========================
# Prediction
# ==========================

def model_prediction(
    resume_text: str,
    job_description: str,
    years_experience: int,
    education: str,
    job_title: str,
):

    # --------------------------
    # Normalize Inputs
    # --------------------------

    education = education.strip()
    job_title = job_title.strip()

    education = LABEL_MAP["education"].get(
        education,
        education,
    )

    job_title = LABEL_MAP["job_title"].get(
        job_title,
        job_title,
    )

    # --------------------------
    # Encode categorical values
    # --------------------------

    def get_encoded_value(value, encoder, label_type):
        if value not in encoder.classes_:
            raise ValueError(
                f"Unknown {label_type}: {value}"
            )

        return encoder.transform([value])[0]

    education_encoded = get_encoded_value(
        education,
        education_encoder,
        "education",
    )

    job_encoded = get_encoded_value(
        job_title,
        job_encoder,
        "job title",
    )

    # --------------------------
    # Semantic Similarity
    # --------------------------

    candidate_embedding = encoder.encode(
        resume_text,
        convert_to_numpy=True,
    )

    job_embedding = encoder.encode(
        job_description,
        convert_to_numpy=True,
    )

    similarity = cosine_similarity(
        candidate_embedding.reshape(1, -1),
        job_embedding.reshape(1, -1),
    )[0][0]

    # --------------------------
    # Feature Vector
    # --------------------------

    features = np.hstack([
        candidate_embedding,
        job_embedding,
        np.array([
            years_experience,
            education_encoded,
            job_encoded,
            similarity,
        ]),
    ])

    if features.shape[0] != 772:
        raise ValueError(
            f"Feature vector shape mismatch. Expected 772 got {features.shape[0]}"
        )

    # --------------------------
    # AI Prediction
    # --------------------------

    prediction = model.predict(features.reshape(1, -1))
    score = float(prediction[0])

    category, recommendation = get_recruitment_insight(score)

    # ==========================
    # Explainability
    # ==========================

    resume_skills = extract_skills(resume_text)
    required_skills = extract_skills(job_description)

    matched_skills = sorted(
        list(set(resume_skills) & set(required_skills))
    )

    missing_skills = sorted(
        list(set(required_skills) - set(resume_skills))
    )

    required_experience = extract_required_experience(job_description)

    experience_gap = max(
        0,
        required_experience - years_experience,
    )
    
    print("RESUME TEXT:")
    print(resume_text[:500])
    print("JOB DESCRIPTION:")
    print(job_description)

    # ==========================
    # Final Response
    # ==========================

    return {
        "ranking_score": round(score, 2),
        "similarity": round(float(similarity), 3),
        "candidate_category": category,
        "recommendation": recommendation,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "experience_gap": experience_gap,
    }