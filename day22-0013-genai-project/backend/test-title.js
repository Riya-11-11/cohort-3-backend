import { generateTitle } from './src/services/ai/ai-title.service.js';
try {
  const result = await generateTitle(
    'I want to learn JavaScript from basics and become a full-stack developer.',
  );

  console.log('Generated title:', result.title);
} catch (error) {
  console.error('Title generation failed:', error);
}