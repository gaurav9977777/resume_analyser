import { NextRequest, NextResponse } from 'next/server';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import OpenAI from 'openai';
import { calculateATSScore, Company } from '@/lib/score';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const role = formData.get('role') as string;
    const company = formData.get('company') as Company;

    if (!file || !role || !company) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    let resumeText = '';

    // Parse Document
    if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
      const data = await pdfParse(buffer);
      resumeText = data.text;
    } else if (
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
      file.name.endsWith('.docx')
    ) {
      const data = await mammoth.extractRawText({ buffer });
      resumeText = data.value;
    } else {
      return NextResponse.json({ error: 'Unsupported file format. Please upload PDF or DOCX.' }, { status: 400 });
    }

    if (!resumeText || resumeText.trim().length === 0) {
      return NextResponse.json({ error: 'Could not extract text from the document.' }, { status: 400 });
    }

    // 1. Calculate Deterministic ATS Score
    const scoringResult = calculateATSScore(resumeText, company, role);

    // 2. Query LLM for Feedback
    const systemPrompt = `You are an expert ATS (Applicant Tracking System) and senior tech recruiter at ${company}.
    The candidate is applying for the role of "${role}".
    
    Given the candidate's parsed resume text and their calculated ATS score of ${scoringResult.overall}/100, provide a personalized analysis in JSON format with exactly the following structure:
    {
      "strengths": ["...", "...", "..."],
      "weaknesses": ["...", "...", "..."],
      "suggestions": ["...", "...", "..."],
      "recommendedRoles": ["...", "...", "..."]
    }
    Make the suggestions highly specific and actionable to improve their chances at ${company}. Keep items concise. Return ONLY valid JSON without any markdown code blocks wrapping it if possible (or I will strip them).
    `;

    // Only sending a truncated version of the resume if it's too long to save tokens
    const maxTextLength = 8000;
    const truncatedResume = resumeText.length > maxTextLength ? resumeText.substring(0, maxTextLength) + '...' : resumeText;

    let llmFeedback = null;

    try {
      if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
        throw new Error('OpenAI API Key is missing or invalid.');
      }

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Resume Text:\n${truncatedResume}` }
        ],
      });

      const content = response.choices[0].message.content;
      if (content) {
        llmFeedback = JSON.parse(content);
      }
    } catch (llmError: any) {
      console.error("LLM Error:", llmError);
      // Fallback feedback if LLM fails (e.g., API key not set)
      llmFeedback = {
        strengths: ["Clear objective", "Technical background"],
        weaknesses: ["Missing specific company keywords", "Lacks quantifiable metrics"],
        suggestions: [
          "Add your OpenAI API key in .env to get AI feedback",
          "Include specific achievements with numbers",
          `Tailor your skills section to match the ${company} job description`
        ],
        recommendedRoles: [role, "Software Engineer", "Technical Lead"]
      };
    }

    // Return the combined payload
    return NextResponse.json({
      score: scoringResult.overall,
      breakdown: scoringResult.breakdown,
      matchedKeywords: scoringResult.matchedKeywords,
      missingKeywords: scoringResult.missingKeywords,
      feedback: llmFeedback
    });

  } catch (error: any) {
    console.error('Analysis error:', error);
    return NextResponse.json({ error: error.message || 'An error occurred during analysis.' }, { status: 500 });
  }
}
