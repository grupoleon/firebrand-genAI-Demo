# Testing Guide

## Prerequisites for Testing

Before testing, ensure:
- [ ] MySQL database is running and initialized
- [ ] `.env` file has valid Claude API key
- [ ] `.env` file has valid ClickUp credentials
- [ ] Engineers are configured in `src/data/engineers.json`
- [ ] Server is running (`npm start`)

---

## Manual Testing Checklist

### 1. Basic Application Load
- [ ] Navigate to `http://localhost:3000`
- [ ] Page loads without errors
- [ ] Chat interface visible on left
- [ ] Preview area visible on right
- [ ] Header displays "AI Prototype Builder"
- [ ] Status indicator shows "Active"

### 2. Initial Greeting
- [ ] Initial AI greeting message appears
- [ ] Message is welcoming and clear
- [ ] No error messages in console

### 3. Conversation Flow
**Test Case: Simple Landing Page Request**

1. **Send first message:**
   - Input: "I want to build a landing page for a coffee shop"
   - [ ] Message appears in chat as user message (purple bubble)
   - [ ] Typing indicator appears
   - [ ] AI response arrives within 5-10 seconds
   - [ ] AI asks a relevant clarifying question

2. **Continue conversation:**
   - Answer AI's questions naturally
   - [ ] Each message is saved and displayed
   - [ ] AI asks 3-5 clarifying questions
   - [ ] AI eventually indicates readiness to build

3. **Ready to build state:**
   - [ ] "Generate Prototype" button becomes visible
   - [ ] Status changes appropriately

### 4. Prototype Generation
1. **Click "Generate Prototype" button:**
   - [ ] Button becomes disabled
   - [ ] Loading indicator appears in preview area
   - [ ] Status changes to "Building"
   
2. **Wait for generation:**
   - [ ] Prototype appears in iframe (may take 30-60 seconds)
   - [ ] HTML renders correctly
   - [ ] No JavaScript errors in console
   - [ ] "Approve" and "Request Changes" buttons appear

3. **Prototype quality check:**
   - [ ] Prototype is interactive
   - [ ] Design is reasonable for requirements
   - [ ] Responsive layout
   - [ ] No broken elements

### 5. Request Changes Flow
1. **Click "Request Changes":**
   - [ ] Prompt appears asking for changes
   - Input: "Make the header blue and add a menu"
   - [ ] Change request appears as user message
   - [ ] AI acknowledges changes
   - [ ] Can generate new prototype version

2. **Generate updated prototype:**
   - [ ] New version reflects requested changes
   - [ ] Version number increments

### 6. Approval and ClickUp Integration
1. **Click "Approve & Create Task":**
   - [ ] Confirmation dialog appears
   - [ ] Click OK to proceed
   
2. **Task creation:**
   - [ ] Success message appears with task URL
   - [ ] Engineer name is displayed
   - [ ] Status updates appropriately
   - [ ] All action buttons become disabled

3. **Verify in ClickUp:**
   - [ ] Task appears in ClickUp
   - [ ] Task has correct title
   - [ ] Task is assigned to an engineer
   - [ ] Task description includes summary
   - [ ] Task includes project link

### 7. Project View Page
1. **Navigate to project page:**
   - URL: `http://localhost:3000/project/{conversationId}`
   - [ ] Page loads successfully
   - [ ] Conversation history displays
   - [ ] Prototype preview shows
   - [ ] All messages are in correct order

### 8. Database Verification
Check that data is persisted correctly:

```sql
USE prototype_builder;

-- Check conversation
SELECT * FROM conversations ORDER BY created_at DESC LIMIT 1;

-- Check messages
SELECT * FROM messages WHERE conversation_id = 'YOUR_CONVERSATION_ID';

-- Check prototypes
SELECT id, conversation_id, version, status FROM prototypes;

-- Check projects
SELECT * FROM projects ORDER BY created_at DESC LIMIT 1;
```

---

## API Testing with cURL

### Test Chat Endpoint
```bash
curl -X POST http://localhost:3000/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{
    "message": "I want to build a website",
    "conversationId": "test_conv_123"
  }'
```

Expected: JSON response with AI message

### Test Prototype Generation
```bash
curl -X POST http://localhost:3000/api/prototype/generate \
  -H "Content-Type: application/json" \
  -d '{
    "conversationId": "test_conv_123"
  }'
```

Expected: JSON response with HTML content

### Test Get History
```bash
curl http://localhost:3000/api/chat/history/test_conv_123
```

Expected: JSON array of messages

---

## Testing Different Scenarios

### Scenario 1: E-commerce Website
```
Conversation Flow:
1. "I need an e-commerce site for selling handmade jewelry"
2. AI asks about products, target audience
3. Answer: "Necklaces, bracelets, rings. Target is women 25-45"
4. AI asks about design preferences
5. Answer: "Modern, elegant, with gold accents"
6. Generate prototype
7. Verify: Shopping cart, product grid, elegant design
```

### Scenario 2: Blog Platform
```
Conversation Flow:
1. "I want to create a tech blog"
2. Answer questions about content, features
3. Generate prototype
4. Request changes: "Add a sidebar with recent posts"
5. Generate updated version
6. Approve
```

### Scenario 3: Portfolio Website
```
Conversation Flow:
1. "Build a portfolio for a photographer"
2. Provide details about gallery, contact form
3. Generate prototype
4. Verify: Image gallery, professional layout
```

---

## Error Testing

### Test Database Connection Failure
1. Stop MySQL server
2. Try to send a message
3. [ ] Graceful error message appears
4. [ ] No application crash

### Test Invalid API Key
1. Set invalid Claude API key in `.env`
2. Restart server
3. Send message
4. [ ] Error message indicates API issue
5. [ ] No sensitive information leaked

### Test Missing Conversation ID
```bash
curl -X POST http://localhost:3000/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello"}'
```
Expected: 400 error with clear message

### Test Invalid Conversation ID
```bash
curl http://localhost:3000/api/chat/history/invalid_id_12345
```
Expected: Empty messages array or 404

---

## Performance Testing

### Load Time
- [ ] Initial page load < 2 seconds
- [ ] Chat message response < 10 seconds
- [ ] Prototype generation < 60 seconds

### Memory Usage
Monitor with:
```bash
# Windows
Get-Process -Name node | Select-Object WorkingSet, CPU

# Check for memory leaks after 10+ conversations
```

### Concurrent Users
Test multiple browser tabs:
- [ ] 3 simultaneous conversations work correctly
- [ ] Messages don't cross between conversations
- [ ] Each conversation maintains separate state

---

## Browser Compatibility

Test in:
- [ ] Chrome/Edge (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Mobile browsers (responsive design)

---

## Security Testing

### XSS Prevention
Try injecting script in message:
```
<script>alert('XSS')</script>
```
- [ ] Script does not execute
- [ ] Message is safely displayed

### SQL Injection
Try in message:
```
'; DROP TABLE messages; --
```
- [ ] No database error
- [ ] Message is safely stored

---

## Regression Testing Checklist

Run after making changes:
- [ ] New conversation starts successfully
- [ ] Messages are sent and received
- [ ] Prototype generation works
- [ ] Approval flow completes
- [ ] ClickUp task creation succeeds
- [ ] Database records are correct
- [ ] No console errors
- [ ] UI remains responsive

---

## Known Issues & Workarounds

### Issue: Prototype takes too long
**Workaround:** Check Claude API rate limits, may need to wait

### Issue: ClickUp task creation fails
**Workaround:** Verify ClickUp credentials and list ID

### Issue: Database connection lost
**Workaround:** Restart MySQL and application

---

## Reporting Issues

When reporting bugs, include:
1. Steps to reproduce
2. Expected behavior
3. Actual behavior
4. Console errors (if any)
5. Browser and OS
6. Conversation ID (if applicable)

---

## Automated Testing (Future)

Consider adding:
- Unit tests for services
- Integration tests for API endpoints
- E2E tests with Playwright/Cypress
- Load testing with Apache JMeter
