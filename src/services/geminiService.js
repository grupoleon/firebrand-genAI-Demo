const { GoogleGenerativeAI } = require('@google/generative-ai');

class GeminiService {
  constructor() {
    this.client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }

  async chat(messages, systemPrompt = '') {
    try {
      const model = this.client.getGenerativeModel({ model: 'gemini-pro' });
      
      // Format conversation for Gemini
      const chatHistory = messages.slice(0, -1).map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }));

      const chat = model.startChat({
        history: chatHistory,
        generationConfig: {
          maxOutputTokens: 4096,
        }
      });

      const lastMessage = messages[messages.length - 1];
      const fullPrompt = systemPrompt ? `${systemPrompt}\n\n${lastMessage.content}` : lastMessage.content;
      
      const result = await chat.sendMessage(fullPrompt);
      const response = await result.response;

      return {
        success: true,
        message: response.text()
      };
    } catch (error) {
      console.error('Gemini API Error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async generateFlow(requirements) {
    const prompt = `Create a detailed user flow diagram description for the following project:

${requirements}

Provide a text-based flow diagram using arrows and simple notation that can be easily visualized.
Include: User entry points, main actions, decision points, and outcomes.`;

    try {
      const model = this.client.getGenerativeModel({ model: 'gemini-pro' });
      const result = await model.generateContent(prompt);
      const response = await result.response;

      return {
        success: true,
        flow: response.text()
      };
    } catch (error) {
      console.error('Flow Generation Error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async askClarifyingQuestion(conversationHistory) {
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

    try {
      const response = await this.chat(conversationHistory, systemPrompt);
      return response;
    } catch (error) {
      console.error('Clarification Error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async generatePrototype(requirements, conversationHistory) {
    const systemPrompt = `You are an expert UI/UX designer and web developer. Your task is to create interactive HTML prototypes based on client requirements.

IMPORTANT GUIDELINES:
1. Generate COMPLETE, STANDALONE HTML prototypes with inline CSS and JavaScript
2. Make prototypes interactive and visually appealing
3. Use modern, clean design principles
4. Include placeholder content that demonstrates the functionality
5. Add comments to explain key sections
6. Make it responsive and mobile-friendly
7. This is a PROTOTYPE, not production code - focus on demonstrating the concept
8. Use CDN links for any external libraries if needed

Return ONLY the complete HTML code, nothing else.`;

    try {
      const messages = [
        ...conversationHistory,
        {
          role: 'user',
          content: `Based on our conversation, please generate a complete HTML prototype. The requirements are:\n\n${requirements}\n\nGenerate a complete, standalone HTML file with inline CSS and JavaScript.`
        }
      ];

      const response = await this.chat(messages, systemPrompt);
      
      if (response.success) {
        // Extract HTML from response (in case it's wrapped in code blocks)
        let html = response.message;
        const htmlMatch = html.match(/```html\n([\s\S]*?)\n```/) || html.match(/```\n([\s\S]*?)\n```/);
        if (htmlMatch) {
          html = htmlMatch[1];
        }
        
        return {
          success: true,
          html: html
        };
      }
      
      return response;
    } catch (error) {
      console.error('Prototype Generation Error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async summarizeConversation(conversationHistory) {
    const systemPrompt = `You are a project analyst. Summarize the conversation into a clear, structured project brief suitable for a developer.

Include:
1. Project Overview (2-3 sentences)
2. Target Users
3. Key Features (bullet points)
4. Design Preferences
5. Technical Notes (if any mentioned)

Keep it concise and actionable.`;

    try {
      const messages = [
        ...conversationHistory,
        {
          role: 'user',
          content: 'Please provide a comprehensive summary of this project discussion.'
        }
      ];

      const response = await this.chat(messages, systemPrompt);
      return response;
    } catch (error) {
      console.error('Summary Error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = new GeminiService();
