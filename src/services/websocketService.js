class WebSocketService {
  constructor() {
    this.ws = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 1000;
    this.listeners = new Map();
    this.isConnected = false;
  }

  connect() {
    try {
      // For now, we'll simulate WebSocket with polling
      // In production, you'd use: this.ws = new WebSocket('ws://localhost:5000');
      this.isConnected = true;
      this.startPolling();
      this.emit('connected');
    } catch (error) {
      console.error('WebSocket connection failed:', error);
      this.isConnected = false;
      this.emit('error', error);
    }
  }

  disconnect() {
    this.isConnected = false;
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
    }
    this.emit('disconnected');
  }

  startPolling() {
    // Poll for new messages every 3 seconds
    this.pollingInterval = setInterval(async () => {
      if (this.isConnected) {
        try {
          const response = await fetch('http://localhost:5000/api/messages');
          if (response.ok) {
            const data = await response.json();
            this.emit('messages', data.data);
          }
        } catch (error) {
          console.error('Polling failed:', error);
        }
      }
    }, 3000);
  }

  sendMessage(message) {
    if (this.isConnected) {
      // In a real WebSocket implementation, you'd send like this:
      // this.ws.send(JSON.stringify(message));
      
      // For now, we'll just emit the message locally
      this.emit('message', message);
    }
  }

  // Event listener methods
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('Error in event listener:', error);
        }
      });
    }
  }

  // Reconnection logic
  reconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Reconnecting... Attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts}`);
      
      setTimeout(() => {
        this.connect();
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
      console.error('Max reconnection attempts reached');
      this.emit('maxReconnectAttemptsReached');
    }
  }

  // Get connection status
  getConnectionStatus() {
    return this.isConnected;
  }
}

export default new WebSocketService(); 