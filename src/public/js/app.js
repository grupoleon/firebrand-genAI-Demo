// Global state
let conversationId = document.getElementById('conversation-id').value;
let currentPrototypeId = null;
let isProcessing = false;
let readyToBuild = false;

// DOM elements
const messagesContainer = document.getElementById('messages-container');
const messagesArea = document.getElementById('messages-area');
const messageInput = document.getElementById('message-input');
const chatForm = document.getElementById('chat-form');
const previewArea = document.getElementById('preview-area');
const previewStatus = document.getElementById('preview-status');
const statusIndicator = document.getElementById('status-indicator');
const generateBtn = document.getElementById('generate-btn');
const approveBtn = document.getElementById('approve-btn');
const changesBtn = document.getElementById('changes-btn');

// Initialize
window.addEventListener('DOMContentLoaded', () => {
  loadChatHistory();
  setupEventListeners();
});

function setupEventListeners() {
  chatForm.addEventListener('submit', handleSendMessage);
  generateBtn.addEventListener('click', handleGeneratePrototype);
  approveBtn.addEventListener('click', handleApprovePrototype);
  changesBtn.addEventListener('click', handleRequestChanges);
}

async function loadChatHistory() {
  try {
    const response = await fetch(`/api/chat/history/${conversationId}`);
    const data = await response.json();

    if (data.success && data.messages.length > 0) {
      data.messages.forEach(msg => {
        addMessageToUI(msg.role, msg.content, false);
      });
      scrollToBottom();
    } else {
      // Start with initial greeting if no history
      addMessageToUI('assistant', "Hello! I'm here to help you build a prototype for your project. Let's start by understanding what you need. What kind of application or website are you looking to create?", false);
    }
  } catch (error) {
    console.error('Error loading chat history:', error);
    addMessageToUI('assistant', "Hello! I'm here to help you build a prototype for your project. Let's start by understanding what you need. What kind of application or website are you looking to create?", false);
  }
}

async function handleSendMessage(e) {
  e.preventDefault();

  const message = messageInput.value.trim();
  if (!message || isProcessing) return;

  // Add user message to UI
  addMessageToUI('user', message);
  messageInput.value = '';
  isProcessing = true;
  setStatus('processing');

  try {
    // Show typing indicator
    const typingId = showTypingIndicator();

    // Send message to backend
    const response = await fetch('/api/chat/message', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message,
        conversationId
      })
    });

    const data = await response.json();

    // Remove typing indicator
    removeTypingIndicator(typingId);

    if (data.success) {
      // Remove READY_TO_BUILD from display if present
      let displayMessage = data.message;
      if (displayMessage.includes('READY_TO_BUILD')) {
        displayMessage = displayMessage.replace('READY_TO_BUILD', '').trim();
        readyToBuild = true;
        generateBtn.style.display = 'flex';
        previewStatus.textContent = 'Ready to generate prototype!';
        
        // If message becomes empty after removing READY_TO_BUILD, add a default message
        if (!displayMessage) {
          displayMessage = "Perfect! I have all the information I need. Click 'Generate Prototype' to see your interactive prototype.";
        }
      }

      addMessageToUI('assistant', displayMessage);
    } else {
      addMessageToUI('assistant', 'Sorry, I encountered an error. Please try again.');
    }
  } catch (error) {
    console.error('Error sending message:', error);
    removeTypingIndicator();
    addMessageToUI('assistant', 'Sorry, I encountered an error. Please try again.');
  } finally {
    isProcessing = false;
    setStatus('active');
  }
}

async function handleGeneratePrototype() {
  if (isProcessing) return;

  isProcessing = true;
  setStatus('building');
  previewStatus.textContent = 'Generating prototype...';
  generateBtn.disabled = true;

  try {
    showPreviewLoader();

    const response = await fetch('/api/prototype/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        conversationId
      })
    });

    const data = await response.json();

    if (data.success) {
      currentPrototypeId = data.version;
      displayPrototype(data.html);
      previewStatus.textContent = `Prototype v${data.version} generated successfully!`;
      
      // Show action buttons
      approveBtn.style.display = 'flex';
      changesBtn.style.display = 'flex';
      generateBtn.style.display = 'none';

      addMessageToUI('assistant', '✨ I\'ve generated a prototype for you! Please review it on the right. You can approve it to create a task, or request changes.');
    } else {
      previewStatus.textContent = 'Failed to generate prototype';
      addMessageToUI('assistant', 'Sorry, I couldn\'t generate the prototype. Please try again or provide more details.');
    }
  } catch (error) {
    console.error('Error generating prototype:', error);
    previewStatus.textContent = 'Error generating prototype';
    addMessageToUI('assistant', 'Sorry, an error occurred while generating the prototype.');
  } finally {
    isProcessing = false;
    setStatus('active');
    generateBtn.disabled = false;
  }
}

async function handleApprovePrototype() {
  if (isProcessing || !currentPrototypeId) return;

  const confirmApprove = confirm('This will create a task in ClickUp and assign it to an engineer. Continue?');
  if (!confirmApprove) return;

  isProcessing = true;
  setStatus('processing');
  approveBtn.disabled = true;
  changesBtn.disabled = true;

  try {
    // First approve the prototype
    await fetch('/api/prototype/approve', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        prototypeId: currentPrototypeId
      })
    });

    // Then create ClickUp task
    const response = await fetch('/api/clickup/create-task', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        conversationId
      })
    });

    const data = await response.json();

    if (data.success) {
      const successMessage = `🎉 Great! I've created a task in ClickUp and assigned it to ${data.assignedTo}.\n\nTask URL: ${data.taskUrl}\n\nThe developer will have access to our entire conversation and the prototype. Thank you for using AI Prototype Builder!`;
      
      addMessageToUI('assistant', successMessage);
      
      // Disable all buttons
      approveBtn.style.display = 'none';
      changesBtn.style.display = 'none';
      generateBtn.style.display = 'none';
      
      previewStatus.textContent = 'Project approved and task created!';
    } else {
      addMessageToUI('assistant', 'Sorry, there was an error creating the ClickUp task. Please try again or contact support.');
      approveBtn.disabled = false;
      changesBtn.disabled = false;
    }
  } catch (error) {
    console.error('Error approving prototype:', error);
    addMessageToUI('assistant', 'Sorry, an error occurred while creating the task.');
    approveBtn.disabled = false;
    changesBtn.disabled = false;
  } finally {
    isProcessing = false;
    setStatus('active');
  }
}

async function handleRequestChanges() {
  const changes = prompt('What changes would you like to make to the prototype?');
  if (!changes || !changes.trim()) return;

  isProcessing = true;
  setStatus('processing');
  changesBtn.disabled = true;
  approveBtn.disabled = true;

  try {
    const response = await fetch('/api/prototype/changes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        prototypeId: currentPrototypeId,
        conversationId,
        changes
      })
    });

    const data = await response.json();

    if (data.success) {
      addMessageToUI('user', changes);
      addMessageToUI('assistant', data.aiResponse);

      // Hide prototype action buttons, show generate again
      approveBtn.style.display = 'none';
      changesBtn.style.display = 'none';
      
      // Check if ready to build again
      if (data.aiResponse.includes('READY_TO_BUILD')) {
        generateBtn.style.display = 'flex';
      }
    }
  } catch (error) {
    console.error('Error requesting changes:', error);
    addMessageToUI('assistant', 'Sorry, an error occurred. Please try again.');
  } finally {
    isProcessing = false;
    setStatus('active');
    changesBtn.disabled = false;
    approveBtn.disabled = false;
  }
}

function addMessageToUI(role, content, animate = true) {
  const messageDiv = document.createElement('div');
  messageDiv.className = 'message';
  
  const messageContent = document.createElement('div');
  messageContent.className = role === 'user' ? 'user-message' : 'assistant-message';
  messageContent.textContent = content;
  
  messageDiv.appendChild(messageContent);
  messagesContainer.appendChild(messageDiv);
  
  scrollToBottom();
}

function showTypingIndicator() {
  const typingDiv = document.createElement('div');
  typingDiv.className = 'message';
  typingDiv.id = 'typing-indicator';
  
  const typingContent = document.createElement('div');
  typingContent.className = 'assistant-message';
  typingContent.innerHTML = `
    <div class="loading-dots">
      <span></span>
      <span></span>
      <span></span>
    </div>
  `;
  
  typingDiv.appendChild(typingContent);
  messagesContainer.appendChild(typingDiv);
  scrollToBottom();
  
  return 'typing-indicator';
}

function removeTypingIndicator(id = 'typing-indicator') {
  const typingIndicator = document.getElementById(id);
  if (typingIndicator) {
    typingIndicator.remove();
  }
}

function displayPrototype(html) {
  previewArea.innerHTML = `
    <iframe class="preview-frame rounded-lg shadow-lg" srcdoc="${escapeHtml(html)}"></iframe>
  `;
}

function showPreviewLoader() {
  previewArea.innerHTML = `
    <div class="prototype-placeholder rounded-lg shadow-inner">
      <div class="text-center">
        <div class="loading-dots mb-4">
          <span></span>
          <span></span>
          <span></span>
        </div>
        <p class="text-gray-600 font-medium">Generating your prototype...</p>
        <p class="text-gray-400 text-sm mt-2">This may take a moment</p>
      </div>
    </div>
  `;
}

function setStatus(status) {
  const badge = statusIndicator;
  
  if (status === 'active') {
    badge.className = 'status-badge status-active';
    badge.innerHTML = `
      <span class="w-2 h-2 rounded-full bg-green-600 animate-pulse"></span>
      <span>Active</span>
    `;
  } else if (status === 'processing') {
    badge.className = 'status-badge status-building';
    badge.innerHTML = `
      <span class="w-2 h-2 rounded-full bg-yellow-600 animate-pulse"></span>
      <span>Processing</span>
    `;
  } else if (status === 'building') {
    badge.className = 'status-badge status-building';
    badge.innerHTML = `
      <span class="w-2 h-2 rounded-full bg-yellow-600 animate-pulse"></span>
      <span>Building</span>
    `;
  }
}

function scrollToBottom() {
  messagesArea.scrollTop = messagesArea.scrollHeight;
}

function escapeHtml(html) {
  return html
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
