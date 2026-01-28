# Quick Setup Guide

## Step 1: Database Setup

1. Make sure MySQL is running
2. Open MySQL command line:
   ```bash
   mysql -u root -p
   ```

3. Run the schema file:
   ```sql
   source src/config/schema.sql
   ```

   Or manually run these commands:
   ```sql
   CREATE DATABASE IF NOT EXISTS prototype_builder;
   USE prototype_builder;

   -- Copy and paste the contents from src/config/schema.sql
   ```

## Step 2: Environment Configuration

1. Open `.env` file
2. Update these critical values:

   **Database Configuration:**
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=YOUR_MYSQL_PASSWORD
   DB_NAME=prototype_builder
   ```

   **Claude API (Required):**
   ```env
   CLAUDE_API_KEY=sk-ant-xxxxx
   ```
   Get your key from: https://console.anthropic.com/

   **ClickUp API (Required):**
   ```env
   CLICKUP_API_KEY=pk_xxxxx
   CLICKUP_WORKSPACE_ID=xxxxx
   CLICKUP_LIST_ID=xxxxx
   ```
   Get your keys from: https://app.clickup.com/settings/apps

   **Optional APIs:**
   - OpenAI: https://platform.openai.com/api-keys
   - Gemini: https://makersuite.google.com/app/apikey

## Step 3: Configure Engineers

Edit `src/data/engineers.json`:

```json
{
  "engineers": [
    {
      "id": "eng_001",
      "name": "Your Name",
      "clickup_id": "YOUR_CLICKUP_USER_ID",
      "email": "your.email@company.com",
      "active": true
    }
  ]
}
```

To find your ClickUp user ID:
1. Go to ClickUp
2. Click on your avatar → Settings
3. Your user ID is in the URL or API settings

## Step 4: Run the Application

```bash
# Start the server
npm start

# Or for development with auto-reload (install nodemon first)
npm install -g nodemon
npm run dev
```

## Step 5: Test the Application

1. Open browser: http://localhost:3000
2. You should see the chat interface
3. Start typing a message to test the connection

## Verification Checklist

- [ ] MySQL database created and tables exist
- [ ] `.env` file has correct database credentials
- [ ] Claude API key is set in `.env`
- [ ] ClickUp API credentials are configured
- [ ] Engineers are added to `engineers.json`
- [ ] Server starts without errors
- [ ] Can access http://localhost:3000
- [ ] Chat interface loads properly

## Common Issues

### "Database connection failed"
- Check MySQL is running
- Verify database credentials in `.env`
- Ensure `prototype_builder` database exists

### "CLAUDE_API_KEY not found"
- Add your Claude API key to `.env` file
- No quotes needed around the value

### "Cannot find module"
- Run `npm install` again
- Delete `node_modules` and `package-lock.json`, then run `npm install`

### Port 3000 already in use
- Change PORT in `.env` to another value (e.g., 3001)

## Testing the Full Flow

1. **Start a conversation**: Type "I want to build a landing page for a coffee shop"
2. **Answer AI questions**: Provide details when asked
3. **Generate prototype**: Click "Generate Prototype" when button appears
4. **Review**: Check the prototype in the preview panel
5. **Approve or Request Changes**: Use the buttons to proceed
6. **Check ClickUp**: If approved, a task should be created in ClickUp

## Next Steps

- Add more engineers to `engineers.json`
- Configure additional AI services (OpenAI, Gemini)
- Customize the UI in `src/views/index.ejs`
- Add authentication for production use
- Set up proper error logging

## Support

If you encounter issues:
1. Check the console logs for error messages
2. Verify all API keys are valid
3. Ensure database connection is working
4. Review the README.md for detailed documentation
