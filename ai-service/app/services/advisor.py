import re
from typing import List


def generate_improvement_suggestions(
    resume_text: str,
    resume_skills: List[str],
    matched_skills: List[str],
    missing_required: List[str],
    missing_preferred: List[str],
    semantic_score: int,
) -> List[str]:
    """
    Generates actionable, grounded resume improvement tips based on the user's
    actual resume content and skill gap results.
    """
    suggestions = []

    # 1. Address high-priority missing required skills
    if missing_required:
        top_missing = ", ".join(missing_required[:4])
        suggestions.append(
            f"High-Priority Skill Gap: The job description emphasizes {top_missing}. "
            f"If you have coursework, personal project experience, or hands-on familiarity with any of these, "
            f"explicitly highlight them in your Technical Skills and Project bullet points."
        )

    # 2. Leverage existing matched skills more strongly
    if matched_skills:
        strengths = ", ".join(matched_skills[:4])
        suggestions.append(
            f"Strengthen Core Alignment: Your resume already aligns well on {strengths}. "
            f"Ensure each of these skills is demonstrated inside concrete project outcomes rather than only listed in a skills section."
        )

    # 3. Check for quantifiable impact metrics (numbers, %, latency, users)
    metrics_found = re.findall(r"\b\d+(?:\.\d+)?%|\b\d+\+\b|\b\d+x\b", resume_text)
    if len(metrics_found) < 2:
        suggestions.append(
            "Add Quantifiable Impact Metrics: Recruiters and ATS systems favor measurable results. "
            "Try adding specific figures to your project bullets (e.g., 'Reduced API response time by 35%' or 'Handled 500+ test records')."
        )

    # 4. Address bonus/preferred skills
    if missing_preferred:
        top_pref = ", ".join(missing_preferred[:3])
        suggestions.append(
            f"Competitive Edge (Preferred Qualifications): Consider building a small proof-of-concept or earning a certification in "
            f"{top_pref} to stand out among applicants."
        )

    # 5. Check contextual domain phrasing if semantic similarity is low
    if semantic_score < 55:
        suggestions.append(
            "Improve Contextual Keyword Alignment: Mirror key role terminology and action verbs from the job description "
            "in your professional summary and project descriptions so your experience reads directly relevant to the role."
        )

    # 6. Check for standard ATS-friendly section headings
    lower_resume = resume_text.lower()
    if "project" not in lower_resume and "experience" not in lower_resume:
        suggestions.append(
            "Structure for ATS Parsing: Use clear, standard section headings such as 'Projects', 'Experience', 'Technical Skills', and 'Education'."
        )

    return suggestions[:5]