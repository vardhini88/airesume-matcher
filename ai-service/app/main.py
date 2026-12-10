from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from app.services.pdf_parser import extract_text_from_pdf
from app.services.skill_extractor import extract_skills, classify_jd_skills
from app.services.scorer import calculate_match_report
from app.services.advisor import generate_improvement_suggestions

app = FastAPI(
    title="AI Resume & Job Description Matcher Service",
    description="NLP microservice for PDF parsing, skill gap analysis, and explainable scoring",
    version="1.0.0"
)


@app.get("/health")
def health_check():
    return {
        "status": "OK",
        "message": "Python FastAPI AI service is running smoothly!"
    }


@app.post("/api/analyze")
async def analyze_resume(
    resume: UploadFile = File(...),
    job_description: str = Form(...)
):
    if not resume.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    if not job_description or len(job_description.strip()) < 30:
        raise HTTPException(status_code=400, detail="Please provide a valid job description.")

    # 1. Extract plain text from the uploaded PDF resume
    file_bytes = await resume.read()
    resume_text = extract_text_from_pdf(file_bytes)

    # 2. Extract skills from resume & classify required vs. preferred skills in JD
    resume_skills = extract_skills(resume_text)
    jd_classified = classify_jd_skills(job_description)

    # 3. Compute explainable match score and skill gap lists
    match_report = calculate_match_report(
        resume_text=resume_text,
        jd_text=job_description,
        resume_skills=resume_skills,
        required_skills=jd_classified["required_skills"],
        preferred_skills=jd_classified["preferred_skills"],
    )

    # 4. Generate grounded resume improvement suggestions
    suggestions = generate_improvement_suggestions(
        resume_text=resume_text,
        resume_skills=resume_skills,
        matched_skills=match_report["matched_skills"],
        missing_required=match_report["missing_required_skills"],
        missing_preferred=match_report["missing_preferred_skills"],
        semantic_score=match_report["breakdown"]["semantic_similarity_score"],
    )

    return {
        **match_report,
        "detected_resume_skills": resume_skills,
        "suggestions": suggestions,
    }