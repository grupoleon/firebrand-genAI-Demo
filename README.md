# AI Prototype Builder

A full-stack application that transforms client requirements into interactive prototypes using AI. Clients describe their project needs through a chat interface, and the AI generates HTML prototypes, which can then be approved and converted into ClickUp tasks for development teams.

## 🚀 Features

- **Interactive Chat Interface**: Client-friendly conversational flow to gather requirements
- **AI-Powered Prototype Generation**: Automatically creates interactive HTML prototypes
- **Multiple AI Service Support**: Switch between Claude, ChatGPT, and Gemini APIs
- **Real-time Preview**: Side-by-side chat and prototype preview
- **Approval Workflow**: Review, request changes, or approve prototypes
- **ClickUp Integration**: Automatically create tasks with random engineer assignment
- **Clean Professional Design**: Modern UI built with Tailwind CSS v4
- **MySQL Database**: Persistent storage of conversations, prototypes, and projects

## 🛠 Tech Stack

### Backend
- **Node.js** with **Express.js**
- **MySQL** database
- **EJS** templating engine

### Frontend
- **HTML** with **EJS**
- **Vanilla JavaScript**
- **Tailwind CSS v4**

### AI Services
- **Claude API** (Anthropic)
- **ChatGPT API** (OpenAI)
- **Gemini API** (Google)

### Integrations
- **ClickUp API** for task management

## 📋 Prerequisites

- Node.js (v16 or higher)
- MySQL (v8 or higher)
- API Keys for:
  - Claude (Anthropic)
  - OpenAI (optional)
  - Gemini (optional)
  - ClickUp

## 🔧 Installation

1. **Clone the repository**
   ```bash
   cd firebrand-genAI-Demo
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up MySQL database**
   ```bash
   # Log into MySQL
   mysql -u root -p

   # Run the schema
   source src/config/schema.sql
   ```

4. **Configure environment variables**
   ```bash
   # Copy the example env file
   cp .env.example .env
   ```

   Edit `.env` and add your API keys and database credentials:
   ```env
   # Database
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=prototype_builder
   DB_PORT=3306

   # AI Services (at minimum, add Claude API key)
   CLAUDE_API_KEY=your_claude_api_key_here
   OPENAI_API_KEY=your_openai_api_key_here
   GEMINI_API_KEY=your_gemini_api_key_here

   # ClickUp
   CLICKUP_API_KEY=your_clickup_api_key_here
   CLICKUP_WORKSPACE_ID=your_workspace_id
   CLICKUP_LIST_ID=your_list_id
   ```

5. **Configure engineers for task assignment**
   
   Edit `src/data/engineers.json` to add your team's ClickUp IDs:
   ```json
   {
     "engineers": [
       {
         "id": "eng_001",
         "name": "John Doe",
         "clickup_id": "123456789",
         "email": "john.doe@example.com",
         "active": true
       }
     ]
   }
   ```

## 🚀 Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The application will be available at `http://localhost:3000`

## 📁 Project Structure

```
firebrand-genAI-Demo/
├── src/
│   ├── config/
│   │   ├── database.js          # MySQL connection
│   │   └── schema.sql            # Database schema
│   ├── controllers/
│   │   ├── chatController.js     # Chat logic
│   │   ├── prototypeController.js # Prototype generation
│   │   └── clickupController.js  # ClickUp integration
│   ├── models/
│   │   ├── Conversation.js       # Conversation model
│   │   ├── Prototype.js          # Prototype model
│   │   └── Project.js            # Project model
│   ├── routes/
│   │   ├── chat.js               # Chat routes
│   │   ├── prototype.js          # Prototype routes
│   │   └── clickup.js            # ClickUp routes
│   ├── services/
│   │   ├── aiService.js          # AI service orchestrator
│   │   ├── claudeService.js      # Claude API integration
│   │   ├── openaiService.js      # OpenAI API integration
│   │   ├── geminiService.js      # Gemini API integration
│   │   └── clickupService.js     # ClickUp API integration
│   ├── views/
│   │   └── index.ejs             # Main UI template
│   ├── public/
│   │   ├── js/
│   │   │   └── app.js            # Frontend JavaScript
│   │   └── css/
│   ├── data/
│   │   └── engineers.json        # Engineer configuration
│   └── server.js                 # Express server
├── .env                          # Environment variables
├── .env.example                  # Example environment file
├── .gitignore
├── package.json
└── README.md
```

## 🎯 How It Works

1. **Client Entry**: Client accesses the application and sees a chat interface
2. **Requirements Gathering**: AI asks clarifying questions to understand the project
3. **Prototype Generation**: Once enough information is gathered, AI generates an interactive HTML prototype
4. **Review Process**: Client can:
   - Approve the prototype
   - Request changes (returns to chat)
5. **Task Creation**: On approval:
   - AI summarizes the conversation
   - Creates a ClickUp task
   - Randomly assigns to an available engineer
   - Includes conversation history and prototype link

## 🔌 API Endpoints

### Chat
- `POST /api/chat/message` - Send a message
- `GET /api/chat/history/:conversationId` - Get chat history
- `POST /api/chat/new` - Start new conversation

### Prototype
- `POST /api/prototype/generate` - Generate prototype
- `GET /api/prototype/latest/:conversationId` - Get latest prototype
- `GET /api/prototype/versions/:conversationId` - Get all versions
- `POST /api/prototype/approve` - Approve prototype
- `POST /api/prototype/changes` - Request changes

### ClickUp
- `POST /api/clickup/create-task` - Create ClickUp task
- `GET /api/clickup/project/:conversationId` - Get project details

## ⚙️ Configuration

### Switching AI Services

You can configure which AI service to use for different tasks in `.env`:

```env
AI_CHAT_SERVICE=claude        # For conversational flow
AI_PROTOTYPE_SERVICE=claude   # For HTML generation
AI_IMAGE_SERVICE=openai       # For image generation
AI_FLOW_SERVICE=gemini        # For flow diagrams
```

Options: `claude`, `openai`, `gemini`

## 🎨 Design Features

- **Split-screen Layout**: Chat on left (40%), preview on right (60%)
- **Responsive Design**: Works on desktop and tablet
- **Professional Styling**: Clean, modern interface with Tailwind CSS
- **Real-time Updates**: Smooth animations and status indicators
- **Accessible**: Keyboard navigation and screen reader friendly

## 🔐 Security Notes

- Never commit `.env` file
- Keep API keys secure
- Use environment variables for sensitive data
- Implement proper authentication in production
- Sanitize user inputs
- Use HTTPS in production

## 🐛 Troubleshooting

### Database Connection Issues
```bash
# Check MySQL is running
mysql -u root -p

# Verify database exists
SHOW DATABASES;

# Check user permissions
SHOW GRANTS FOR 'root'@'localhost';
```

### API Key Issues
- Verify API keys are correct in `.env`
- Check API service quotas and limits
- Ensure proper API permissions

### Port Already in Use
```bash
# Change PORT in .env
PORT=3001
```

## 📝 Development Notes

- The application uses Claude by default for the best conversational experience
- Prototypes are HTML-based for maximum compatibility
- Database stores all conversations for reference
- Engineer assignment is truly random from active engineers only
- All AI responses are logged for debugging

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📄 License

ISC

## 👥 Support

For issues or questions, please contact the development team.

---

Built with ❤️ using AI-powered technology
