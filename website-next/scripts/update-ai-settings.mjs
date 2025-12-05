#!/usr/bin/env node

/**
 * Update AI Settings to use latest models
 * Usage: node scripts/update-ai-settings.mjs
 */

const API_URL = 'http://localhost:3000/api/ai/settings';

async function updateAISettings() {
  console.log('\n🔧 Updating AI Settings to use latest models...\n');

  const newSettings = {
    primaryProvider: 'openai',
    fallbackProvider: 'gemini',
    enableFallback: true,
    openaiModel: 'gpt-4o', // GPT-4 Omni (Latest flagship)
    geminiModel: 'gemini-2.5-flash', // Gemini 2.5 Flash (Dec 2024 - best price/performance)
    ragEnabled: true,
    ragTopK: 5,
    ragMinSimilarity: 0.5,
    ragContextWindow: 3,
    autoSync: false,
    syncInterval: 60,
    syncOnContentChange: true,
    syncDebounceDelay: 300,
  };

  try {
    const response = await fetch(API_URL, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(newSettings),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${await response.text()}`);
    }

    const result = await response.json();
    
    console.log('✅ AI Settings updated successfully!\n');
    console.log('📋 New Settings:');
    console.log(`   Primary Provider: ${result.settings.primaryProvider}`);
    console.log(`   Fallback Provider: ${result.settings.fallbackProvider}`);
    console.log(`   OpenAI Model: ${result.settings.openaiModel}`);
    console.log(`   Gemini Model: ${result.settings.geminiModel}`);
    console.log(`   Fallback Enabled: ${result.settings.enableFallback}`);
    console.log(`   RAG Enabled: ${result.settings.ragEnabled}\n`);

  } catch (error) {
    console.error('❌ Failed to update AI settings:', error.message);
    process.exit(1);
  }
}

// Run
updateAISettings();
