/**
 * AetherTales AI Service
 * Supports OpenAI GPT-4o, Grok, and Claude 3.5 Sonnet.
 * Switch provider via AI_PROVIDER env var.
 */

export type StoryLength = 'short_story' | 'novella' | 'chapter' | 'series_starter';
export type StoryTone = 'dramatic' | 'lighthearted' | 'dark' | 'romantic' | 'suspenseful' | 'whimsical' | 'literary' | 'action-packed';

export interface StoryRequest {
  category: string;
  prompt?: string;
  length: StoryLength;
  tone: StoryTone;
  protagonist?: string;
  setting?: string;
}

export interface StoryResponse {
  title: string;
  content: string;
  summary: string;
  tags: string[];
  wordCount: number;
}

const WORD_COUNTS: Record<StoryLength, { min: number; target: number }> = {
  short_story: { min: 1500, target: 2500 },
  novella:     { min: 4000, target: 6000 },
  chapter:     { min: 2500, target: 4000 },
  series_starter: { min: 3500, target: 5000 },
};

const LENGTH_LABELS: Record<StoryLength, string> = {
  short_story: 'a compelling short story (~2,500 words)',
  novella: 'a rich novella excerpt (~6,000 words)',
  chapter: 'a gripping opening chapter (~4,000 words)',
  series_starter: 'a captivating series starter (~5,000 words)',
};

function buildSystemPrompt(): string {
  return `You are a world-class literary author — think Cormac McCarthy's prose, Neil Gaiman's imagination, Gillian Flynn's psychological depth, and Brandon Sanderson's world-building. You write fiction that is emotionally resonant, cinematically vivid, and deeply immersive.

Your stories feature:
- Rich, sensory prose that puts readers inside the world
- Complex, flawed, deeply human characters with clear motivations
- Tight, escalating tension with meaningful stakes
- Dialogue that feels authentic and reveals character
- Satisfying story beats and emotional payoffs
- A distinct narrative voice that matches the genre and tone

You ALWAYS return a JSON object with EXACTLY these fields:
{
  "title": "Compelling story title",
  "content": "The full story text (use \\n\\n for paragraph breaks)",
  "summary": "A 2-3 sentence hook-style summary",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"]
}

Never truncate. Never summarize instead of writing. Write the complete story.`;
}

function buildUserPrompt(req: StoryRequest): string {
  const lengthDesc = LENGTH_LABELS[req.length];
  const { target } = WORD_COUNTS[req.length];

  let prompt = `Write ${lengthDesc} in the ${req.category} genre with a ${req.tone} tone.\n\n`;

  if (req.prompt) prompt += `Story premise/prompt: "${req.prompt}"\n\n`;
  if (req.protagonist) prompt += `Protagonist: ${req.protagonist}\n`;
  if (req.setting) prompt += `Setting: ${req.setting}\n`;

  prompt += `\nTarget word count: ~${target} words. Do NOT stop early. Write until the story feels complete and satisfying.\n`;
  prompt += `Return ONLY valid JSON — no markdown fences, no extra text.`;

  return prompt;
}

async function callOpenAI(req: StoryRequest, apiKey: string): Promise<StoryResponse> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: buildSystemPrompt() },
        { role: 'user', content: buildUserPrompt(req) },
      ],
      max_tokens: 8000,
      temperature: 0.85,
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(`OpenAI error: ${err.error?.message || response.statusText}`);
  }

  const data = await response.json();
  const parsed = JSON.parse(data.choices[0].message.content) as StoryResponse;
  parsed.wordCount = parsed.content.split(/\s+/).length;
  return parsed;
}

async function callGrok(req: StoryRequest, apiKey: string): Promise<StoryResponse> {
  const response = await fetch('https://api.x.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'grok-2-1212',
      messages: [
        { role: 'system', content: buildSystemPrompt() },
        { role: 'user', content: buildUserPrompt(req) },
      ],
      max_tokens: 8000,
      temperature: 0.9,
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(`Grok error: ${err.error?.message || response.statusText}`);
  }

  const data = await response.json();
  const content = data.choices[0].message.content;
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Grok: No JSON found in response');
  const parsed = JSON.parse(jsonMatch[0]) as StoryResponse;
  parsed.wordCount = parsed.content.split(/\s+/).length;
  return parsed;
}

async function callClaude(req: StoryRequest, apiKey: string): Promise<StoryResponse> {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 8096,
      system: buildSystemPrompt(),
      messages: [{ role: 'user', content: buildUserPrompt(req) }],
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(`Claude error: ${err.error?.message || response.statusText}`);
  }

  const data = await response.json();
  const content = data.content[0].text;
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Claude: No JSON found in response');
  const parsed = JSON.parse(jsonMatch[0]) as StoryResponse;
  parsed.wordCount = parsed.content.split(/\s+/).length;
  return parsed;
}

export async function generateStory(req: StoryRequest): Promise<StoryResponse> {
  const provider = process.env.AI_PROVIDER || 'openai';

  switch (provider) {
    case 'grok':
      return callGrok(req, process.env.GROK_API_KEY!);
    case 'claude':
      return callClaude(req, process.env.ANTHROPIC_API_KEY!);
    case 'openai':
    default:
      return callOpenAI(req, process.env.OPENAI_API_KEY!);
  }
}
