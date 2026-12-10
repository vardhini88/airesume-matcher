import re
from typing import List, Dict
from app.utils.skills_db import SKILL_SYNONYMS


def extract_skills(text: str) -> List[str]:
    """
    Scans input text for known skills & aliases using token-boundary matching,
    returning a deduplicated, sorted list of canonical skill names.
    """
    if not text:
        return []

    lowered_text = text.lower()
    found_skills = set()

    for canonical_skill, aliases in SKILL_SYNONYMS.items():
        for alias in aliases:
            # Escape special regex chars like '+' in 'c++' or '#' in 'c#'
            escaped_alias = re.escape(alias)
            # Ensure alias is not embedded inside a larger word (e.g., 'java' inside 'javascript')
            pattern = rf"(?<![a-zA-Z0-9]){escaped_alias}(?![a-zA-Z0-9])"
            if re.search(pattern, lowered_text):
                found_skills.add(canonical_skill)
                break

    return sorted(found_skills)


def classify_jd_skills(jd_text: str) -> Dict[str, List[str]]:
    """
    Splits a Job Description into Required vs. Preferred sections and extracts
    skills for each category.
    """
    # Look for section headers indicating preferred / bonus qualifications
    preferred_markers = re.compile(
        r"(preferred\s+qualifications?|preferred\s+skills?|nice\s+to\s+have|"
        r"good\s+to\s+have|bonus\s+skills?|optional\s+qualifications?|desired\s+skills?)",
        re.IGNORECASE,
    )

    match = preferred_markers.search(jd_text)

    if match:
        required_section = jd_text[: match.start()]
        preferred_section = jd_text[match.start() :]
    else:
        required_section = jd_text
        preferred_section = ""

    required_skills = extract_skills(required_section)
    preferred_skills = [
        skill for skill in extract_skills(preferred_section)
        if skill not in required_skills
    ]

    return {
        "required_skills": required_skills,
        "preferred_skills": preferred_skills,
    }