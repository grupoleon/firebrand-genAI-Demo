# System Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                          CLIENT BROWSER                          │
│                                                                   │
│  ┌───────────────────┐              ┌─────────────────────────┐ │
│  │  Chat Interface   │              │   Prototype Preview     │ │
│  │   (Left Panel)    │              │    (Right Panel)        │ │
│  │                   │              │                         │ │
│  │  - Message Input  │              │  - HTML iframe          │ │
│  │  - Chat History   │              │  - Action Buttons       │ │
│  │  - Typing Indicator│              │  - Version Display      │ │
│  └─────────┬─────────┘              └──────────┬──────────────┘ │
│            │                                   │                 │
│            └───────────────┬───────────────────┘                 │
│                            │                                     │
└────────────────────────────┼─────────────────────────────────────┘
                             │ HTTP/AJAX
                             │
┌────────────────────────────▼─────────────────────────────────────┐
│                      EXPRESS.JS SERVER                           │
│                      (Node.js Backend)                           │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                    ROUTES LAYER                          │   │
│  │  /api/chat/*  │  /api/prototype/*  │  /api/clickup/*    │   │
│  └──────────────────────┬───────────────────────────────────┘   │
│                         │                                        │
│  ┌──────────────────────▼───────────────────────────────────┐   │
│  │                 CONTROLLERS LAYER                        │   │
│  │  ChatController │ PrototypeController │ ClickUpController│   │
│  └──────────────────────┬───────────────────────────────────┘   │
│                         │                                        │
│  ┌──────────────────────▼───────────────────────────────────┐   │
│  │                  SERVICES LAYER                          │   │
│  │                                                           │   │
│  │  ┌─────────────┐  ┌──────────────┐  ┌───────────────┐  │   │
│  │  │ AI Service  │  │ClickUp Service│  │ Database Layer│  │   │
│  │  │(Orchestrator)│  │              │  │   (Models)    │  │   │
│  │  └──────┬──────┘  └──────────────┘  └───────────────┘  │   │
│  │         │                                                │   │
│  │    ┌────┴────┬──────────┬──────────┐                   │   │
│  │    ▼         ▼          ▼          ▼                   │   │
│  │  Claude   OpenAI    Gemini    [Future]                 │   │
│  │  Service  Service   Service   Services                 │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
└───────────────────┬──────────────────────┬───────────────────────┘
                    │                      │
         ┌──────────▼────────┐  ┌─────────▼──────────┐
         │   MySQL Database  │  │  ClickUp API       │
         │                   │  │                    │
         │  - conversations  │  │  - Create Tasks    │
         │  - messages       │  │  - Assign Engineers│
         │  - prototypes     │  │  - Add Comments    │
         │  - projects       │  │                    │
         └───────────────────┘  └────────────────────┘
```

## Data Flow

### 1. Chat Message Flow
```
User Types Message
      │
      ▼
Frontend (app.js) captures input
      │
      ▼
POST /api/chat/message
      │
      ▼
ChatController.sendMessage()
      │
      ├─► Save to Database (Conversation Model)
      │
      ├─► Fetch conversation history
      │
      ├─► Send to AI Service (askClarifyingQuestion)
      │        │
      │        ├─► Determine which AI provider (env config)
      │        │
      │        └─► Call appropriate service (Claude/OpenAI/Gemini)
      │                 │
      │                 └─► AI API Request/Response
      │
      ├─► Save AI response to Database
      │
      └─► Return response to frontend
            │
            ▼
Display message in chat UI
```

### 2. Prototype Generation Flow
```
User clicks "Generate Prototype"
      │
      ▼
Frontend triggers generation
      │
      ▼
POST /api/prototype/generate
      │
      ▼
PrototypeController.generate()
      │
      ├─► Fetch conversation history
      │
      ├─► Extract requirements
      │
      ├─► Call AI Service (generatePrototype)
      │        │
      │        └─► Claude generates complete HTML
      │
      ├─► Get next version number
      │
      ├─► Save prototype to Database
      │
      └─► Return HTML to frontend
            │
            ▼
Display in iframe preview
```

### 3. Approval & ClickUp Flow
```
User clicks "Approve & Create Task"
      │
      ▼
Frontend confirms action
      │
      ▼
POST /api/prototype/approve
      │
      ▼
Update prototype status to 'approved'
      │
      ▼
POST /api/clickup/create-task
      │
      ▼
ClickUpController.createTask()
      │
      ├─► Fetch conversation history
      │
      ├─► Generate summary via AI Service
      │
      ├─► Get latest prototype
      │
      ├─► Call ClickUpService.createTask()
      │        │
      │        ├─► Read engineers.json
      │        │
      │        ├─► Select random active engineer
      │        │
      │        ├─► Prepare task data
      │        │
      │        └─► POST to ClickUp API
      │
      ├─► Save project record to Database
      │
      ├─► Update conversation status to 'completed'
      │
      └─► Return task details to frontend
            │
            ▼
Display success message with task URL
```

## Component Responsibilities

### Frontend (index.ejs + app.js)
- User interface rendering
- Message input/output
- Prototype preview in iframe
- State management (conversation ID, current prototype)
- API communication
- Loading states and animations

### Routes Layer
- Define API endpoints
- Map URLs to controllers
- HTTP method handling

### Controllers Layer
- Request validation
- Business logic orchestration
- Response formatting
- Error handling

### Services Layer
**AI Service (Orchestrator)**
- Selects appropriate AI provider based on config
- Unified interface for all AI operations
- Handles conversation context
- Manages prompt engineering

**Individual AI Services**
- Claude: Conversational AI, prototype generation, summarization
- OpenAI: Alternative chat, image generation
- Gemini: Flow diagrams, alternative processing

**ClickUp Service**
- Task creation
- Engineer assignment
- Attachment management
- Comment posting

### Models Layer
- Database queries
- Data validation
- CRUD operations
- Relationships management

### Database Layer
- Persistent storage
- Data integrity
- Indexing for performance
- Foreign key relationships

## Technology Stack Details

### Frontend Stack
```
HTML/EJS
   └─► Templating: Dynamic content rendering
   
Tailwind CSS v4 (CDN)
   └─► Styling: Modern, responsive design
   
Vanilla JavaScript
   └─► Interactivity: No framework overhead
   └─► Fetch API: AJAX requests
   └─► DOM manipulation: UI updates
```

### Backend Stack
```
Node.js v16+
   └─► Runtime: JavaScript on server
   
Express.js v5
   ├─► Routing: RESTful API
   ├─► Middleware: Body parsing, sessions
   └─► Static files: Public assets
   
MySQL2
   └─► Database: Connection pooling, promises
   
dotenv
   └─► Configuration: Environment variables
```

### AI Integration Stack
```
@anthropic-ai/sdk
   └─► Claude API: Primary conversational AI
   
openai
   └─► OpenAI API: GPT-4, DALL-E
   
@google/generative-ai
   └─► Gemini API: Google's AI models
```

### External Services
```
ClickUp API
   └─► Project management integration
   └─► Task creation and assignment
```

## Deployment Architecture (Recommended)

```
┌──────────────────────────────────────────────────────┐
│                   Load Balancer                      │
│                 (Nginx/CloudFlare)                   │
└─────────────────────┬────────────────────────────────┘
                      │
        ┌─────────────┼─────────────┐
        │             │             │
        ▼             ▼             ▼
   ┌─────────┐  ┌─────────┐  ┌─────────┐
   │ Server 1│  │ Server 2│  │ Server 3│
   │  Node.js│  │  Node.js│  │  Node.js│
   └────┬────┘  └────┬────┘  └────┬────┘
        │            │            │
        └────────────┼────────────┘
                     │
            ┌────────▼────────┐
            │  MySQL Cluster  │
            │   (Primary +    │
            │    Replicas)    │
            └─────────────────┘
```

## Security Layers

```
┌─────────────────────────────────────────┐
│  1. Network Security (HTTPS, Firewall)  │
├─────────────────────────────────────────┤
│  2. Application Security (Helmet.js)    │
├─────────────────────────────────────────┤
│  3. Authentication (Future: JWT/OAuth)  │
├─────────────────────────────────────────┤
│  4. Session Management (express-session)│
├─────────────────────────────────────────┤
│  5. Input Validation (Parameterized SQL)│
├─────────────────────────────────────────┤
│  6. Environment Variables (.env)        │
├─────────────────────────────────────────┤
│  7. API Rate Limiting (Future: express-│
│     rate-limit)                         │
└─────────────────────────────────────────┘
```

## Scalability Considerations

### Horizontal Scaling
- Multiple Node.js instances behind load balancer
- Stateless API design (session in DB/Redis)
- Database read replicas

### Vertical Scaling
- Increase server resources (CPU, RAM)
- Database query optimization
- Connection pool tuning

### Caching Strategy
- Redis for session storage
- Conversation cache (reduce DB queries)
- Static asset CDN

### Queue System (Future)
- Bull/BullMQ for background jobs
- Prototype generation queue
- Email notification queue
- ClickUp task creation queue

## Monitoring Points

```
┌─────────────────────────────────────────┐
│  Application Metrics                    │
│  - Request rate                         │
│  - Response time                        │
│  - Error rate                           │
│  - Active connections                   │
├─────────────────────────────────────────┤
│  Database Metrics                       │
│  - Query performance                    │
│  - Connection pool usage                │
│  - Table sizes                          │
├─────────────────────────────────────────┤
│  AI Service Metrics                     │
│  - API call count                       │
│  - Response time                        │
│  - Token usage                          │
│  - Error rates                          │
├─────────────────────────────────────────┤
│  Business Metrics                       │
│  - Conversations started                │
│  - Prototypes generated                 │
│  - Tasks created                        │
│  - Approval rate                        │
└─────────────────────────────────────────┘
```

---

This architecture provides:
✅ Separation of concerns
✅ Scalability
✅ Maintainability
✅ Testability
✅ Extensibility
