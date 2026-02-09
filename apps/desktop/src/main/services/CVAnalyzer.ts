import fs from 'fs';
import path from 'path';
import OpenAI from 'openai';
import { createRequire } from 'module';
import mammoth from 'mammoth';

const require = createRequire(import.meta.url);
const pdf = require('pdf-parse');

export interface CVProfile {
    primary_roles: string[];
    core_skills: {
        technical: string[];
        functional: string[];
    };
    years_of_experience: Record<string, number>;
    industry_domain: string;
    seniority_level: 'junior' | 'mid' | 'senior' | 'lead' | 'executive';
    uncertainties: string[];
}

// Initialize OpenAI client
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || ''
});

export class CVAnalyzer {
    private cvText: string = '';
    private profile: CVProfile | null = null;

    async loadCV(filePath: string): Promise<void> {
        console.log('📄 Loading CV from:', filePath);

        try {
            const buffer = fs.readFileSync(filePath);
            const ext = path.extname(filePath).toLowerCase();

            if (ext === '.pdf') {
                console.log('📑 Parsing PDF file...');
                try {
                    const data = await pdf(buffer);
                    this.cvText = data.text;
                    // Clean up: remove excessive whitespace and control chars
                    this.cvText = this.cvText.replace(/\n+/g, '\n').replace(/[^\x20-\x7E\n]/g, '').trim();
                    console.log(`✅ PDF Parsed: ${this.cvText.length} chars extracted.`);

                    if (this.cvText.length < 50) {
                        throw new Error('Text extraction resulted in empty content. This PDF might be an image scan.');
                    }
                } catch (pdfError) {
                    console.error('PDF parsing failed:', pdfError);
                    throw new Error('Failed to extract text from PDF. It might be password protected or corrupted.');
                }
            } else if (ext === '.docx') {
                console.log('📝 Parsing DOCX file...');
                const result = await mammoth.extractRawText({ buffer: buffer });
                this.cvText = result.value.trim();
                console.log(`✅ DOCX Parsed: ${this.cvText.length} chars extracted.`);
                if (result.messages.length > 0) {
                    console.warn('DOCX warnings:', result.messages);
                }
            } else if (ext === '.txt') {
                this.cvText = buffer.toString('utf-8');
                console.log(`✅ TXT Loaded: ${this.cvText.length} chars.`);
            } else {
                // Try reading as text anyway (for .doc or other formats)
                this.cvText = buffer.toString('utf-8');
                console.warn('⚠️ Unknown format, trying basic text read.');
            }

            if (!this.cvText || this.cvText.length < 50) {
                throw new Error('The extracted text is too short. Please convert your CV to a standard .docx or .txt file.');
            }

            // Log a snippet for verification
            console.log(`📋 Content Preview: "${this.cvText.substring(0, 100)}..."`);

        } catch (error) {
            console.error('❌ Error loading CV:', error);
            throw error; // Re-throw to inform UI
        }
    }

    async analyzeWithAI(): Promise<CVProfile> {
        if (!this.cvText) {
            throw new Error('No CV loaded. Call loadCV() first.');
        }

        console.log('🤖 Analyzing CV with OpenAI GPT-4 Turbo...');
        console.log(`📊 CV Text Length: ${this.cvText.length} characters`);

        try {
            const completion = await openai.chat.completions.create({
                model: 'gpt-4-turbo',
                messages: [
                    {
                        role: 'system',
                        content: `You are an expert CV/Resume analyzer. Extract structured information from resumes and return it in JSON format.

Your task is to analyze the CV and extract:
1. Primary roles (max 3 most relevant job titles/positions the person has held or is qualified for)
2. Technical skills (programming languages, frameworks, tools, technologies - be comprehensive)
3. Functional skills (soft skills, management, leadership, domain expertise)
4. Years of experience (total years of professional experience, and years with specific technologies if mentioned)
5. Industry domain (e.g., "FinTech", "E-commerce", "Healthcare", "IT Services")
6. Seniority level based on experience:
   - junior: 0-2 years
   - mid: 3-5 years
   - senior: 6-10 years
   - lead: 11-15 years
   - executive: 16+ years

IMPORTANT: Be thorough in extracting ALL skills mentioned in the CV. Don't miss any technical skills, tools, or technologies.

Return ONLY valid JSON in this exact format:
{
  "primary_roles": ["Role 1", "Role 2", "Role 3"],
  "core_skills": {
    "technical": ["Skill 1", "Skill 2", "Skill 3", ...],
    "functional": ["Skill 1", "Skill 2", ...]
  },
  "years_of_experience": {
    "total": 20,
    "Java": 15,
    "Python": 10
  },
  "industry_domain": "Industry Name",
  "seniority_level": "executive",
  "uncertainties": ["Any unclear or missing information"]
}`
                    },
                    {
                        role: 'user',
                        content: `Analyze this CV and extract ALL information comprehensively:\n\n${this.cvText}`
                    }
                ],
                temperature: 0.2,
                response_format: { type: 'json_object' }
            });

            const responseText = completion.choices[0]?.message?.content;
            if (!responseText) {
                throw new Error('No response from OpenAI');
            }

            console.log('📊 Raw AI Response:', responseText);

            let profile: CVProfile;
            try {
                profile = JSON.parse(responseText) as CVProfile;
            } catch (parseError) {
                console.error('❌ JSON Parse Error:', parseError);
                console.error('Response text:', responseText);
                throw new Error('Failed to parse AI response as JSON');
            }

            // Validate and normalize the profile with detailed logging
            console.log('🔍 Validating profile...');
            console.log('  - Primary roles:', profile.primary_roles);
            console.log('  - Technical skills:', profile.core_skills?.technical?.length || 0);
            console.log('  - Functional skills:', profile.core_skills?.functional?.length || 0);
            console.log('  - Years of experience:', profile.years_of_experience);

            this.profile = {
                primary_roles: Array.isArray(profile.primary_roles) ? profile.primary_roles : [],
                core_skills: {
                    technical: Array.isArray(profile.core_skills?.technical) ? profile.core_skills.technical : [],
                    functional: Array.isArray(profile.core_skills?.functional) ? profile.core_skills.functional : []
                },
                years_of_experience: profile.years_of_experience || { total: 0 },
                industry_domain: profile.industry_domain || 'Unknown',
                seniority_level: profile.seniority_level || 'mid',
                uncertainties: Array.isArray(profile.uncertainties) ? profile.uncertainties : []
            };

            console.log('✅ CV analysis complete!');
            console.log('  - Roles:', this.profile.primary_roles.length, '→', this.profile.primary_roles);
            console.log('  - Technical Skills:', this.profile.core_skills.technical.length, '→', this.profile.core_skills.technical.slice(0, 10));
            console.log('  - Functional Skills:', this.profile.core_skills.functional.length);
            console.log('  - Experience:', this.profile.years_of_experience.total, 'years');
            console.log('  - Seniority:', this.profile.seniority_level);
            console.log('  - Industry:', this.profile.industry_domain);

            return this.profile;
        } catch (error) {
            console.error('❌ AI analysis error:', error);
            if (error instanceof Error) {
                console.error('Error message:', error.message);
                console.error('Error stack:', error.stack);
            }
            throw new Error(`Failed to analyze CV with AI: ${(error as Error).message}`);
        }
    }

    getProfile(): CVProfile | null {
        return this.profile;
    }

    saveProfile(outputPath: string): void {
        if (!this.profile) {
            throw new Error('No profile to save. Run analyzeWithAI() first.');
        }

        fs.writeFileSync(outputPath, JSON.stringify(this.profile, null, 2));
        console.log('💾 Profile saved to:', outputPath);
    }
}
