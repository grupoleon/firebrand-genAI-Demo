const claudeService = require('./claudeService');
const openaiService = require('./openaiService');
const geminiService = require('./geminiService');

class AIService {
  constructor() {
    this.services = {
      claude: claudeService,
      openai: openaiService,
      gemini: geminiService
    };
  }

  getChatService() {
    const service = process.env.AI_CHAT_SERVICE || 'claude';
    return this.services[service];
  }

  getPrototypeService() {
    const service = process.env.AI_PROTOTYPE_SERVICE || 'claude';
    return this.services[service];
  }

  getImageService() {
    const service = process.env.AI_IMAGE_SERVICE || 'openai';
    return this.services[service];
  }

  getFlowService() {
    const service = process.env.AI_FLOW_SERVICE || 'gemini';
    return this.services[service];
  }

  async chat(messages, systemPrompt = '') {
    const service = this.getChatService();
    return await service.chat(messages, systemPrompt);
  }

  async askClarifyingQuestion(conversationHistory) {
    // Use configured chat service
    const service = this.getChatService();
    if (service.askClarifyingQuestion) {
      return await service.askClarifyingQuestion(conversationHistory);
    }
    // Fallback to chat method with system prompt
    const systemPrompt = `You are a friendly project consultant helping clients define their requirements for a web/app prototype.

Your role:
1. Ask ONE clear, simple question at a time
2. Avoid technical jargon - use plain language
3. Focus on understanding: purpose, target users, key features, design preferences
4. Be conversational and helpful
5. When you have enough information (usually after 3-5 questions), respond with "READY_TO_BUILD" followed by a summary

Ask questions about:
- What problem does this solve?
- Who will use it?
- What are the main features/functions?
- Any design preferences (colors, style, inspiration)?
- Any specific content or data to display?

Keep questions simple and friendly.`;
    return await service.chat(conversationHistory, systemPrompt);
  }

  async generatePrototype(requirements, conversationHistory) {
    // Use configured prototype service
    const service = this.getPrototypeService();
    if (service.generatePrototype) {
      return await service.generatePrototype(requirements, conversationHistory);
    }
    // If no generatePrototype method, return error
    return {
      success: false,
      error: 'Prototype generation not available for selected AI service'
    };
  }

  async generateImage(prompt) {
    const service = this.getImageService();
    if (service.generateImage) {
      return await service.generateImage(prompt);
    }
    return { success: false, error: 'Image generation not available' };
  }

  async generateFlow(requirements) {
    const service = this.getFlowService();
    if (service.generateFlow) {
      return await service.generateFlow(requirements);
    }
    // Fallback to Gemini
    return await geminiService.generateFlow(requirements);
  }

  async summarizeConversation(conversationHistory) {
    // Use configured chat service for summarization
    const service = this.getChatService();
    if (service.summarizeConversation) {
      return await service.summarizeConversation(conversationHistory);
    }
    // Fallback to chat method with system prompt
    const systemPrompt = `You are a project analyst. Summarize the conversation into a clear, structured project brief suitable for a developer.

Include:
1. Project Overview (2-3 sentences)
2. Target Users
3. Key Features (bullet points)
4. Design Preferences
5. Technical Notes (if any mentioned)

Keep it concise and actionable.`;
    
    const messages = [
      ...conversationHistory,
      {
        role: 'user',
        content: 'Please provide a comprehensive summary of this project discussion.'
      }
    ];
    
    return await service.chat(messages, systemPrompt);
  }
}

module.exports = new AIService();
