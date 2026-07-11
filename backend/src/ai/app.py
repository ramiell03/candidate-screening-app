import io

import fitz 
import docx
from fastapi import FastAPI, File, UploadFile, Form
from predict import model_prediction
from asyncio import gather
from typing import List

app = FastAPI()

def extract_text(contents: bytes, filename: str) -> str:
    if filename.endswith(".pdf"):
        doc = fitz.open(stream=contents, filetype="pdf")
        return "\n".join([page.get_text() for page in doc])
    elif filename.endswith(".docx"):
        doc = docx.Document(io.BytesIO(contents))
        return "\n".join([para.text for para in doc.paragraphs])
    return contents.decode("utf-8", errors="ignore")

@app.post("/predict")
async def predict(
    file: UploadFile = File(...),
    jobDescription: str = Form(...),
    yearsOfExperience: int = Form(...),
    education: str = Form(...),
    jobTitle: str = Form(...)
):
    contents = await file.read()
    resume_text = extract_text(contents, file.filename)
    
    return model_prediction(resume_text, jobDescription, yearsOfExperience, education, jobTitle)

@app.post("/batch-predict")
async def batch_predict(
    files: List[UploadFile] = File(...),
    jobDescription: str = Form(...),
    yearsOfExperience: List[int] = Form(...), # Ensure these match the number of files
    education: List[str] = Form(...),
    jobTitle: List[str] = Form(...)
):
    # This logic assumes you are sending lists of data matching the files
    tasks = [
        model_prediction(extract_text(await f.read(), f.filename), jobDescription, yearsOfExperience[i], education[i], jobTitle[i])
        for i, f in enumerate(files)
    ]
    return {"results": await gather(*tasks)}