# 🚀 QUICK START GUIDE - 3 Minutes to Running App

## ✅ Prerequisites Check
- [ ] Node.js installed (v16+) → `node --version`
- [ ] MySQL installed and running → `mysql --version`
- [ ] Claude API key from https://console.anthropic.com/
- [ ] ClickUp API key from https://app.clickup.com/settings/apps

## 📝 Setup in 3 Steps

### Step 1: Database (1 minute)
```bash
# Run automatic setup
npm run init-db
```
✅ This creates the database and all tables automatically

### Step 2: Configuration (1 minute)
Open `.env` file and fill in:
```env
# Database (if using default MySQL setup, only change password)
DB_PASSWORD=your_mysql_password

# API Keys (REQUIRED)
CLAUDE_API_KEY=sk-ant-your-key-here
CLICKUP_API_KEY=pk_your-key-here
CLICKUP_LIST_ID=your-list-id-here
```

**How to get ClickUp List ID:**
1. Open ClickUp
2. Go to the list where tasks should be created
3. Look at URL: `app.clickup.com/WORKSPACE/SPACE/LIST/12345678`
4. Copy the number at the end (12345678)

### Step 3: Configure Engineers (1 minute)
Edit `src/data/engineers.json`:
```json
{
  "engineers": [
    {
      "id": "eng_001",
      "name": "Your Name",
      "clickup_id": "YOUR_USER_ID",
      "email": "you@company.com",
      "active": true
    }
  ]
}
```

**How to get your ClickUp User ID:**
1. Go to ClickUp Settings
2. Click on your name/avatar
3. Look for "Member ID" or check the URL
4. Or use: `https://app.clickup.com/api` → Get User Info

## 🎯 Run the App
```bash
npm start
```

Open browser: **http://localhost:3000**

## ✨ Test It Works

1. **See the chat interface** → ✅ Frontend working
2. **Type "I want to build a website"** → ✅ AI responding
3. **Answer a few questions** → ✅ Conversation flowing
4. **Click "Generate Prototype"** → ✅ AI generating
5. **See prototype in preview** → ✅ Full system working!

## 🆘 Quick Troubleshooting

### Error: "Database connection failed"
```bash
# Check MySQL is running
mysql -u root -p

# If it works, your password is correct
# Update DB_PASSWORD in .env with this password
```

### Error: "CLAUDE_API_KEY not found"
- Open `.env` file
- Make sure there's no space around `=`
- Format: `CLAUDE_API_KEY=sk-ant-xxx` (no quotes needed)

### Error: "Cannot find module"
```bash
# Reinstall dependencies
npm install
```

### Port 3000 already in use
```bash
# Change port in .env
PORT=3001
```

## 📖 Next Steps

Once running successfully:
1. ✅ Test the full flow (chat → prototype → approve → ClickUp)
2. 📚 Read [README.md](README.md) for complete documentation
3. 🧪 Check [TESTING.md](TESTING.md) for testing guide
4. 🏗️ See [ARCHITECTURE.md](ARCHITECTURE.md) to understand the system
5. 🔌 Review [API.md](API.md) for API details

## 🎓 Learn the Codebase

Start here in order:
1. `src/server.js` - Main entry point
2. `src/routes/chat.js` - See how routes work
3. `src/controllers/chatController.js` - Business logic
4. `src/services/aiService.js` - AI integration
5. `src/views/index.ejs` - Frontend UI
6. `src/public/js/app.js` - Frontend JavaScript

## 💡 Pro Tips

### Development Mode (auto-restart on changes)
```bash
npm install -g nodemon
npm run dev
```

### Check Database Content
```bash
mysql -u root -p
USE prototype_builder;
SELECT * FROM conversations ORDER BY created_at DESC LIMIT 5;
SELECT * FROM messages ORDER BY created_at DESC LIMIT 10;
SELECT * FROM prototypes;
```

### View Server Logs
The console will show:
- Incoming requests
- AI responses
- Database connections
- Errors (if any)

### Test Without ClickUp
- You can test chat and prototype generation without ClickUp configured
- ClickUp is only needed for the final approval step

## 🔧 Common Customizations

### Change AI Service
In `.env`:
```env
AI_CHAT_SERVICE=claude     # or openai or gemini
AI_PROTOTYPE_SERVICE=claude # or openai or gemini
```

### Change Port
In `.env`:
```env
PORT=3001
```

### Add More Engineers
In `src/data/engineers.json`, add more objects to the array

### Customize UI
Edit `src/views/index.ejs` (HTML/CSS)
Edit `src/public/js/app.js` (JavaScript behavior)

## 📊 Success Indicators

You know it's working when:
- ✅ Server starts with no errors
- ✅ "Database connected successfully" in console
- ✅ Can open http://localhost:3000
- ✅ Chat loads with greeting message
- ✅ Can send messages and get AI responses
- ✅ Can generate prototypes
- ✅ Prototypes display in preview
- ✅ Can create ClickUp tasks

## 🎉 You're Ready!

Your AI Prototype Builder is now running!

**The system will:**
- Chat with clients naturally
- Ask clarifying questions automatically
- Generate HTML prototypes from conversations
- Create ClickUp tasks with summaries
- Assign tasks to random engineers
- Track everything in the database

**No manual work needed - it's all automated!** 🚀

---

## 📞 Need Help?

1. Check [SETUP.md](SETUP.md) for detailed setup
2. See [TESTING.md](TESTING.md) for testing scenarios
3. Review [API.md](API.md) for API usage
4. Read [ARCHITECTURE.md](ARCHITECTURE.md) for system design
5. Check [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) for overview

---

**Remember:** The first run might take a bit longer as AI services initialize. Subsequent requests will be faster!

Happy prototyping! 🎨✨
