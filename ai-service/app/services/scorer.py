from typing import List, Dict
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


def compute_semantic_similarity(resume_text: str, jd_text: str) -> float:
    """
    Computes TF-IDF Cosine Similarity (0 to 100) between resume text and job description.
    """
    if not resume_text.strip() or not jd_text.strip():
        return 0.0

    vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2))
    tfidf_matrix = vectorizer.fit_transform([resume_text, jd_text])
    similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]

    # Scale raw cosine similarity gently into a realistic 0-100 contextual score
    scaled_score = min(100.0, round(float(similarity) * 180, 1))
    return scaled_score


def calculate_match_report(
    resume_text: str,
    jd_text: str,
    resume_skills: List[str],
    required_skills: List[str],
    preferred_skills: List[str],
) -> Dict:
    """
    Produces an explainable matching score and detailed skill gap breakdown.
    """
    resume_skill_set = set(resume_skills)
    all_jd_skills = set(required_skills) | set(preferred_skills)

    # 1. Identify Matched and Missing Skills
    matched_skills = sorted(list(resume_skill_set & all_jd_skills))
    missing_required = sorted([s for s in required_skills if s not in resume_skill_set])
    missing_preferred = sorted([s for s in preferred_skills if s not in resume_skill_set])

    # 2. Compute Required Skills Score (0 - 100)
    if required_skills:
        matched_req_count = len([s for s in required_skills if s in resume_skill_set])
        required_score = round((matched_req_count / len(required_skills)) * 100, 1)
    else:
        required_score = 100.0

    # 3. Compute Preferred Skills Score (0 - 100)
    if preferred_skills:
        matched_pref_count = len([s for s in preferred_skills if s in resume_skill_set])
        preferred_score = round((matched_pref_count / len(preferred_skills)) * 100, 1)
    else:
        preferred_score = 100.0

    # 4. Compute Contextual Semantic Similarity (0 - 100)
    semantic_score = compute_semantic_similarity(resume_text, jd_text)

    # 5. Weighted Overall Score (50% Required + 20% Preferred + 30% Semantic)
    overall_score = round(
        (0.50 * required_score) + (0.20 * preferred_score) + (0.30 * semantic_score)
    )

    return {
        "overall_score": overall_score,
        "breakdown": {
            "required_skills_score": round(required_score),
            "preferred_skills_score": round(preferred_score),
            "semantic_similarity_score": round(semantic_score),
        },
        "matched_skills": matched_skills,
        "missing_required_skills": missing_required,
        "missing_preferred_skills": missing_preferred,
    }