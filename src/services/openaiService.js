const OpenAI = require('openai');

class OpenAIService {
  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }

  async chat(messages, systemPrompt = '') {
    try {
      const formattedMessages = [
        { role: 'system', content: systemPrompt },
        ...messages
      ];

      const response = await this.client.chat.completions.create({
        model: 'gpt-5-nano',
        messages: formattedMessages
      });

      return {
        success: true,
        message: response.choices[0].message.content,
        usage: response.usage
      };
    } catch (error) {
      console.error('OpenAI API Error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async generateImage(prompt) {
    try {
      const response = await this.client.images.generate({
        model: 'dall-e-3',
        prompt: prompt,
        n: 1,
        size: '1024x1024'
      });

      return {
        success: true,
        imageUrl: response.data[0].url
      };
    } catch (error) {
      console.error('Image Generation Error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async askClarifyingQuestion(conversationHistory) {
    console.log('🤖 OpenAI: Asking clarifying question');
    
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
      console.log('Sending request to OpenAI API...');
      const response = await this.chat(conversationHistory, systemPrompt);
      console.log('✅ OpenAI response received');
      return response;
    } catch (error) {
      console.error('❌ OpenAI Clarification Error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async generatePrototype(requirements, conversationHistory) {
    console.log('🤖 OpenAI: Generating prototype');
    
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
      console.log('Sending request to OpenAI API...');
      const messages = [
        ...conversationHistory,
        {
          role: 'user',
          content: `Based on our conversation, please generate a complete HTML prototype. The requirements are:\n\n${requirements}\n\nGenerate a complete, standalone HTML file with inline CSS and JavaScript.`
        }
      ];

      const response = await this.chat(messages, systemPrompt);
      console.log('✅ OpenAI prototype generated');
      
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
    console.log('🤖 OpenAI: Summarizing conversation');
    
    const systemPrompt = `You are a project analyst. Summarize the conversation into a clear, structured project brief suitable for a developer.

Include:
1. Project Overview (2-3 sentences)
2. Target Users
3. Key Features (bullet points)
4. Design Preferences
5. Technical Notes (if any mentioned)

Keep it concise and actionable.`;

    try {
      console.log('Sending request to OpenAI API...');
      const messages = [
        ...conversationHistory,
        {
          role: 'user',
          content: 'Please provide a comprehensive summary of this project discussion.'
        }
      ];

      const response = await this.chat(messages, systemPrompt);
      console.log('✅ OpenAI summary generated');
      return response;
    } catch (error) {
      console.error('❌ OpenAI Summary Error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = new OpenAIService();
