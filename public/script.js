const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const submitButton = form.querySelector('button[type="submit"]');

// Maintain the conversation history according to the backend API requirement
// Elements must strictly use 'user' and 'model' as roles.
const conversation = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // 1. Add user message to history payload (uses 'user' role)
  conversation.push({ role: 'user', text: userMessage });

  // 2. Add the user's message to the chat UI (uses 'user' styling class)
  appendMessage('user', userMessage);
  input.value = '';

  // 3. Show a temporary "Thinking..." bot message (uses 'bot' styling class)
  const thinkingMessageElement = appendMessage('bot', 'Thinking...');

  // Disable form inputs to prevent duplicate/concurrent submissions
  input.disabled = true;
  if (submitButton) submitButton.disabled = true;

  try {
    // 4. Send the user's message as a POST request to /api/chat
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ conversation })
    });

    if (!response.ok) {
      throw new Error(`Server error: status ${response.status}`);
    }

    const data = await response.json();

    // 5. When the response arrives, replace the "Thinking..." message
    if (data && data.result) {
      thinkingMessageElement.textContent = data.result;

      // Add the model reply to the history payload (uses 'model' role)
      conversation.push({ role: 'model', text: data.result });
    } else {
      // If response body does not contain expected result
      thinkingMessageElement.textContent = 'Sorry, no response received.';
      // Rollback the last unsent user message from the history to keep state synchronized
      conversation.pop();
    }
  } catch (error) {
    console.error('Error fetching AI response:', error);
    // Replace "Thinking..." message with error message
    thinkingMessageElement.textContent = 'Failed to get response from server.';
    // Rollback the last unsent user message from the history to keep state synchronized
    conversation.pop();
  } finally {
    // Re-enable form inputs and scroll to bottom
    input.disabled = false;
    if (submitButton) submitButton.disabled = false;
    input.focus();
    chatBox.scrollTop = chatBox.scrollHeight;
  }
});

/**
 * Creates and appends a message element inside a block-clearing wrapper
 * so that messages stack cleanly regardless of floats.
 * @param {'user'|'bot'} sender - CSS class selector matching user or bot messages
 * @param {string} text - Message text content
 * @returns {HTMLDivElement} - The created message div element
 */
function appendMessage(sender, text) {
  const wrapper = document.createElement('div');
  wrapper.style.clear = 'both';
  wrapper.style.display = 'block';
  wrapper.style.margin = '8px 0';

  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;

  wrapper.appendChild(msg);
  chatBox.appendChild(wrapper);
  chatBox.scrollTop = chatBox.scrollHeight;
  
  return msg;
}
