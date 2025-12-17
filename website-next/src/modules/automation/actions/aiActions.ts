import { registerAction } from '../registry/ActionRegistry';
import { AIService } from '../../support/services/AIService';

export function registerAIActions() {
    registerAction('ai.generate_content', async ({ input }) => {
        if (!input.prompt) {
            throw new Error('Missing required field: prompt');
        }

        const systemPrompt = input.systemPrompt || 'You are a helpful AI assistant for IVY Beauty & Spa.';
        
        try {
            const content = await AIService.generateContent(input.prompt, systemPrompt);
            return { content };
        } catch (error) {
            console.error('AI Generation Error:', error);
            throw new Error('Failed to generate content via AI');
        }
    });

    registerAction('ai.analyze_sentiment', async ({ input }) => {
        if (!input.text) {
            throw new Error('Missing required field: text');
        }

        const prompt = `Analyze the sentiment of the following text. Return a JSON object with "score" (number -1 to 1) and "label" (positive, negative, neutral). Text: "${input.text}"`;
        const systemPrompt = 'You are a sentiment analysis expert. Return ONLY JSON.';

        try {
            const result = await AIService.generateContent(prompt, systemPrompt);
            // Clean JSON
            const cleanJson = result.replace(/```json/g, '').replace(/```/g, '').trim();
            return JSON.parse(cleanJson);
        } catch (error) {
            console.error('Sentiment Analysis Error:', error);
            return { score: 0, label: 'neutral', error: 'Analysis failed' };
        }
    });

    registerAction('ai.generate_image', async ({ input }) => {
        if (!input.prompt) {
            throw new Error('Missing required field: prompt');
        }

        const size = input.size || '1024x1024';
        const quality = input.quality || 'standard';

        try {
            const imageUrl = await AIService.generateImage(input.prompt, size, quality);
            return { imageUrl };
        } catch (error) {
            console.error('AI Image Generation Error:', error);
            throw new Error('Failed to generate image via AI');
        }
    });
}
