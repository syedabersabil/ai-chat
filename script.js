document.addEventListener('DOMContentLoaded', () => {
    const chatMessages = document.getElementById('chatMessages');
    const userInput = document.getElementById('userInput');
    const sendButton = document.getElementById('sendButton');

    // Function to add a message to the chat
    function addMessage(content, isUser = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
        messageDiv.innerHTML = `<div class="message-content">${content}</div>`;
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Function to show typing indicator
    function showTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message bot-message typing-indicator';
        typingDiv.id = 'typingIndicator';
        typingDiv.innerHTML = '<div class="message-content">Thinking...</div>';
        chatMessages.appendChild(typingDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Function to hide typing indicator
    function hideTypingIndicator() {
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    // Function to query Perplexity API
    async function queryPerplexity(prompt) {
        const apiKey = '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'; // Hardcoded API key
        
        const headers = {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
        };
        
        const data = {
            model: "sonar",
            messages: [
                {"role": "system", "content": "Be precise and concise."},
                {"role": "user", "content": prompt}
            ],
            max_tokens: 500,
            temperature: 0.7,
            top_p: 0.9
        };

        try {
            const response = await fetch("https://api.perplexity.ai/chat/completions", {
                method: 'POST',
                headers: headers,
                body: JSON.stringify(data)
            });

            if (response.ok) {
                const result = await response.json();
                return result.choices[0].message.content;
            } else {
                console.error('Error:', response.status, response.statusText);
                return "Sorry, I encountered an error while processing your request.";
            }
        } catch (error) {
            console.error('Error:', error);
            return "Sorry, I encountered an error while processing your request.";
        }
    }

    // Function to handle user message
    async function handleUserMessage() {
        const message = userInput.value.trim();
        if (message === '') return;

        // Add user message to chat
        addMessage(message, true);
        userInput.value = '';

        // Disable input and button while processing
        userInput.disabled = true;
        sendButton.disabled = true;

        // Show typing indicator
        showTypingIndicator();

        // Query Perplexity API
        const response = await queryPerplexity(message);
        
        // Hide typing indicator
        hideTypingIndicator();

        // Add bot response to chat
        addMessage(response);

        // Re-enable input and button
        userInput.disabled = false;
        sendButton.disabled = false;
        userInput.focus();
    }

    // Event listeners
    sendButton.addEventListener('click', handleUserMessage);
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleUserMessage();
        }
    });

    // Focus on input field
    userInput.focus();
});