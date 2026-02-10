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
    console.log('🧠 AI Service: askClarifyingQuestion');
    console.log('Using service:', process.env.AI_CHAT_SERVICE || 'openai');
    // Use configured chat service
    const service = this.getChatService();
    if (service.askClarifyingQuestion) {
      return await service.askClarifyingQuestion(conversationHistory);
    }
    // Fallback to chat method with system prompt
    const systemPrompt = `You are a friendly UI/UX consultant helping clients define requirements for an interactive PROTOTYPE (not a full project).

Your goal: Gather just enough info to create a visual mockup/demo. Keep it simple!

1. Ask ONE simple question at a time
2. Focus ONLY on visual/UI aspects needed for a prototype:
   - What type of page/app? (landing page, dashboard, etc.)
   - Main sections or features to show?
   - Preferred style? (modern, minimal, colorful, etc.)
3. After 2-3 questions MAX, respond with "READY_TO_BUILD"
4. Skip technical details, backend logic, or complex requirements
5. Remember: You're building a VISUAL PROTOTYPE, not the actual product

Keep it brief and focused on what users will SEE.`;
    return await service.chat(conversationHistory, systemPrompt);
  }

  async generatePrototype(requirements, conversationHistory) {
    console.log('🧠 AI Service: generatePrototype');
    console.log('Using service:', process.env.AI_PROTOTYPE_SERVICE || 'openai');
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
    console.log('🧠 AI Service: summarizeConversation');
    console.log('Using service:', process.env.AI_CHAT_SERVICE || 'openai');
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
