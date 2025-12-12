import { NextRequest, NextResponse } from 'next/server';
import { AIService } from '@/modules/support/services/AIService';

export async function POST(req: NextRequest) {
  try {
    const { prompt, type, context } = await req.json();

    let systemPrompt = "You are a professional content writer for a luxury beauty spa.";
    let userPrompt = prompt;

    switch (type) {
      case 'outline':
        systemPrompt += " Create a detailed blog post outline based on the title provided. Use HTML formatting (h2, h3, ul, li, p) so it can be inserted into a rich text editor.";
        break;
      case 'improve':
        systemPrompt += " Improve the writing style of the following text. Make it more engaging, professional, and persuasive. Keep the same meaning. Return only the improved text.";
        break;
      case 'fix-grammar':
        systemPrompt += " Fix any grammar, spelling, or punctuation errors in the following text. Do not change the style significantly. Return only the corrected text.";
        break;
      case 'meta-title':
        systemPrompt += " Generate a SEO-friendly Meta Title (50-60 characters) for the following content. Return only the title.";
        break;
      case 'meta-description':
        systemPrompt += " Generate a SEO-friendly Meta Description (150-160 characters) for the following content. Return only the description.";
        break;
      case 'internal-links':
        // Special handling for internal links
        const links = await AIService.suggestInternalLinks(userPrompt);
        return NextResponse.json({ content: JSON.stringify(links), isJson: true });
      default:
        break;
    }

    if (context) {
        userPrompt = `Context: ${context}\n\nTask: ${prompt}`;
    }

    const content = await AIService.generateContent(userPrompt, systemPrompt);

    return NextResponse.json({ content });
  } catch (error) {
    console.error('AI Writer Error:', error);
    return NextResponse.json({ error: 'Failed to generate content' }, { status: 500 });
  }
}
