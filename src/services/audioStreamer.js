export class AudioStreamer {
    constructor(wsHost = 'localhost:8000', pythonEditor = null) {
        this.wsHost = wsHost;
        this.pythonEditor = pythonEditor;
        this.ws = null;
        this.mediaRecorder = null;
        this.audioContext = null;
        this.isRecording = false;
        this.clientId = 'client_' + Math.random().toString(36).substr(2, 9);
        this.playbackContext = null;
        this.audioQueue = [];
        this.isPlaying = false;
        this.isConnecting = false;
        this.connectionAttempts = 0;
        this.textWs = null;
        this.textWsConnecting = false;
        this.keepAliveInterval = null;
        this.lastKeepAliveTime = 0;
        this.textWsRetryCount = 0;
        this.maxTextWsRetries = 5;
        this.textWsRetryDelay = 1000;
        
        // Initialize text websocket with a slight delay to ensure the server is ready
        setTimeout(() => this.connectTextWebSocket(), 1000);
    }

    async connectTextWebSocket() {
        // Don't try to reconnect if we're already connecting
        if (this.textWsConnecting) {
            console.log('Text WebSocket connection already in progress, skipping');
            return;
        }
        
        // Clear any existing keep-alive interval
        if (this.keepAliveInterval) {
            clearInterval(this.keepAliveInterval);
            this.keepAliveInterval = null;
        }
        
        this.textWsConnecting = true;
        
        try {
            // Close existing connection properly if it exists
            if (this.textWs) {
                try {
                    console.log('Closing existing text WebSocket before creating a new one');
                    this.textWs.onclose = null; // Remove the onclose handler to prevent reconnection loop
                    this.textWs.close();
                    this.textWs = null;
                    
                    // Small delay to ensure the backend has time to clean up
                    await new Promise(resolve => setTimeout(resolve, 500));
                } catch (e) {
                    console.error('Error closing existing text WebSocket:', e);
                }
            }
            
            const wsUrl = `ws://${this.wsHost}/ws/text/${this.clientId}`;
            console.log('Creating text WebSocket connection to:', wsUrl);
            
            // Create a connection timeout
            const connectionTimeout = setTimeout(() => {
                console.log('Text WebSocket connection attempt timed out');
                if (this.textWs && this.textWs.readyState !== WebSocket.OPEN) {
                    try {
                        this.textWs.close();
                    } catch (e) {
                        console.error('Error closing timed out WebSocket:', e);
                    }
                    this.textWs = null;
                    this.textWsConnecting = false;
                    this.handleTextWsRetry('Connection timeout');
                }
            }, 5000);
            
            this.textWs = new WebSocket(wsUrl);
            
            this.textWs.onopen = () => {
                console.log('Text WebSocket connected successfully');
                clearTimeout(connectionTimeout);
                this.textWsConnecting = false;
                this.textWsRetryCount = 0; // Reset retry count on successful connection
                this.updateStatus('Text WebSocket Connected', true);
                this.lastKeepAliveTime = Date.now();
                
                // Send an initial message immediately
                try {
                    if (this.textWs && this.textWs.readyState === WebSocket.OPEN) {
                        console.log('Sending initial message to text WebSocket');
                        this.textWs.send(JSON.stringify({
                            type: 'init',
                            clientId: this.clientId,
                            timestamp: Date.now()
                        }));
                    }
                } catch (e) {
                    console.error('Error sending initial message:', e);
                }
                
                // Register with main WebSocket if connected
                if (this.ws && this.ws.readyState === WebSocket.OPEN) {
                    setTimeout(() => {
                        this.registerTextWebSocket();
                    }, 500);
                }
                
                // Set up a keep-alive interval to prevent the backend from timing out
                // The backend is waiting for messages with websocket.receive()
                this.keepAliveInterval = setInterval(() => {
                    try {
                        if (this.textWs && this.textWs.readyState === WebSocket.OPEN) {
                            console.log('Sending keep-alive message to text WebSocket');
                            this.textWs.send(JSON.stringify({
                                type: 'keep-alive',
                                clientId: this.clientId,
                                timestamp: Date.now()
                            }));
                            this.lastKeepAliveTime = Date.now();
                            
                            // Re-register with main WebSocket periodically to ensure connection
                            if (this.ws && this.ws.readyState === WebSocket.OPEN) {
                                this.registerTextWebSocket();
                            }
                        } else {
                            // If the connection is closed, clear the interval and try to reconnect
                            clearInterval(this.keepAliveInterval);
                            this.keepAliveInterval = null;
                            this.handleTextWsRetry('Keep-alive check failed');
                        }
                    } catch (e) {
                        console.error('Error in keep-alive interval:', e);
                        clearInterval(this.keepAliveInterval);
                        this.keepAliveInterval = null;
                        this.handleTextWsRetry('Keep-alive error');
                    }
                }, 2000); // Send a keep-alive message every 2 seconds
            };

            this.textWs.onmessage = (event) => {
                console.log('Received text data:', event.data);
                this.lastKeepAliveTime = Date.now(); // Update last activity time
                try {
                    const message = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
                    console.log('Parsed message:', message);
                    this.displayMessage(message);
                } catch (error) {
                    console.error('Error processing text message:', error);
                    this.displayMessage(event.data);
                }
            };

            this.textWs.onclose = (event) => {
                console.log(`Text WebSocket closed with code ${event.code}, reason: ${event.reason || 'No reason provided'}`);
                clearTimeout(connectionTimeout);
                this.textWsConnecting = false;
                this.updateStatus('Text WebSocket Disconnected', false);
                
                // Clear the keep-alive interval
                if (this.keepAliveInterval) {
                    clearInterval(this.keepAliveInterval);
                    this.keepAliveInterval = null;
                }
                
                // Handle reconnection with retry logic
                this.handleTextWsRetry(`Connection closed with code ${event.code}`);
            };

            this.textWs.onerror = (error) => {
                console.error('Text WebSocket error:', error);
                // Don't clear the timeout here, let onclose handle it
                this.textWsConnecting = false;
                this.updateStatus('Text WebSocket Error', false);
                
                // Clear the keep-alive interval
                if (this.keepAliveInterval) {
                    clearInterval(this.keepAliveInterval);
                    this.keepAliveInterval = null;
                }
                
                // The onclose event will be triggered after this
            };
            
        } catch (error) {
            console.error('Error creating text WebSocket:', error);
            this.textWsConnecting = false;
            
            // Clear the keep-alive interval
            if (this.keepAliveInterval) {
                clearInterval(this.keepAliveInterval);
                this.keepAliveInterval = null;
            }
            
            this.handleTextWsRetry('Connection creation error');
        }
    }

    // Handle WebSocket reconnection with exponential backoff
    handleTextWsRetry(reason) {
        this.textWsRetryCount++;
        const delay = Math.min(this.textWsRetryDelay * Math.pow(1.5, this.textWsRetryCount - 1), 10000);
        
        console.log(`Text WebSocket retry ${this.textWsRetryCount}/${this.maxTextWsRetries} in ${delay}ms. Reason: ${reason}`);
        
        if (this.textWsRetryCount <= this.maxTextWsRetries) {
            setTimeout(() => this.connectTextWebSocket(), delay);
        } else {
            console.error(`Failed to connect text WebSocket after ${this.maxTextWsRetries} attempts. Will try again when needed.`);
            this.textWsRetryCount = 0; // Reset for future attempts
            
            // Try one more time after a longer delay
            setTimeout(() => {
                console.log('Making final attempt to reconnect text WebSocket after max retries');
                this.connectTextWebSocket();
            }, 15000);
        }
    }

    // Simple method to force reconnection of the text WebSocket
    reconnectTextWebSocket() {
        console.log('Forcing text WebSocket reconnection');
        
        // Clear the keep-alive interval
        if (this.keepAliveInterval) {
            clearInterval(this.keepAliveInterval);
            this.keepAliveInterval = null;
        }
        
        // Close existing connection if any
        if (this.textWs) {
            try {
                this.textWs.onclose = null; // Remove the onclose handler to prevent reconnection loop
                this.textWs.close();
                this.textWs = null;
            } catch (e) {
                console.error('Error closing text WebSocket:', e);
            }
        }
        
        this.textWsConnecting = false; // Reset the connecting flag
        this.textWsRetryCount = 0; // Reset retry count for forced reconnection
        
        // Connect again after a short delay
        setTimeout(() => this.connectTextWebSocket(), 500);
    }

    displayMessage(message) {
        // This will be overridden by the context
        console.log('Received message:', message);
    }

    updateStatus(message, isConnected) {
        // This will be overridden by the context
        console.log('Status update:', message, isConnected);
    }

    async checkServer() {
        console.log('Checking server availability...');
        try {
            const response = await fetch(`http://${this.wsHost}/`, {
                mode: 'cors',
                headers: {
                    'Accept': 'application/json'
                },
                // Add a timeout to avoid hanging
                signal: AbortSignal.timeout(3000)
            });
            console.log('Server response:', response.status);
            if (!response.ok) {
                throw new Error(`Server returned ${response.status}`);
            }
            return true;
        } catch (error) {
            console.error('Server check failed:', error);
            console.log('Proceeding with WebSocket connection attempt...');
            return true; // Continue anyway
        }
    }

    async connectWebSocket() {
        console.log('Starting WebSocket connection...');
        
        if (this.ws) {
            console.log('Closing existing WebSocket connection');
            this.ws.close();
            this.ws = null;
        }
        this.isConnecting = false;

        return new Promise((resolve, reject) => {
            try {
                if (this.isConnecting) {
                    throw new Error('Connection already in progress');
                }

                this.isConnecting = true;
                const wsUrl = `ws://${this.wsHost}/ws/${this.clientId}`;
                console.log('Creating new WebSocket connection to:', wsUrl);
                
                this.ws = new WebSocket(wsUrl);

                const connectionTimeout = setTimeout(() => {
                    console.log('Connection attempt timed out');
                    if (this.ws && this.ws.readyState !== WebSocket.OPEN) {
                        this.ws.close();
                        this.ws = null;
                        this.isConnecting = false;
                        reject(new Error('Connection timeout'));
                    }
                }, 5000);

                this.ws.onopen = () => {
                    console.log('WebSocket connection established');
                    clearTimeout(connectionTimeout);
                    this.isConnecting = false;
                    this.updateStatus('Connected', true);

                    // Register text WebSocket after successful connection
                    setTimeout(() => {
                        this.registerTextWebSocket();
                    }, 500);

                    this.ws.onmessage = async (event) => {
                        try {
                            if (typeof event.data === 'string') {
                                try {
                                    const jsonData = JSON.parse(event.data);
                                    if (jsonData.type === 'should_stop') {
                                        console.log('Received stop signal from backend');
                                        this.audioQueue = [];
                                        this.isPlaying = false;
                                        
                                        if (this.currentSource) {
                                            this.currentSource.stop();
                                            this.currentSource.disconnect();
                                            this.currentSource = null;
                                        }
                                        
                                        this.updateStatus('Stopped', false);
                                        return;
                                    }
                                } catch (e) {
                                    // Not JSON data, continue with normal audio processing
                                }
                            }

                            if (event.data instanceof Blob) {
                                const arrayBuffer = await event.data.arrayBuffer();
                                this.audioQueue.push(arrayBuffer);
                                
                                if (!this.isPlaying) {
                                    await this.playNextChunk();
                                }
                            }
                        } catch (error) {
                            console.error('Error handling audio chunk:', error);
                        }
                    };
                    
                    resolve();
                };

                this.ws.onclose = (event) => {
                    console.log(`WebSocket connection closed: Code ${event.code}, Reason: ${event.reason || 'No reason provided'}`);
                    clearTimeout(connectionTimeout);
                    this.isConnecting = false;
                    this.ws = null;
                    
                    // Don't reject if it's a normal closure
                    if (event.code === 1000 || event.code === 1001) {
                        console.log('Clean WebSocket closure');
                        resolve();
                    } else {
                        reject(new Error(`Connection closed with code ${event.code}`));
                    }
                };

                this.ws.onerror = (error) => {
                    console.error('WebSocket error:', error);
                    clearTimeout(connectionTimeout);
                    this.isConnecting = false;
                    
                    // The WebSocket will also trigger onclose after an error,
                    // so we'll just log here and let onclose handle the rejection
                    console.log('WebSocket error occurred, waiting for close event');
                };

            } catch (error) {
                console.error('Error in connectWebSocket:', error);
                this.isConnecting = false;
                this.ws = null;
                reject(error);
            }
        });
    }

    async startRecording() {
        console.log('=== Starting new recording session ===');
        try {
            // Check if server is reachable
            await this.checkServer().catch(() => console.warn('Server check failed, but attempting connection anyway'));
            
            console.log('Initializing audio context');
            if (!this.playbackContext) {
                this.playbackContext = new (window.AudioContext || window.webkitAudioContext)({
                    sampleRate: 16000
                });
            }
            
            if (this.playbackContext.state === 'suspended') {
                console.log('Resuming audio context');
                await this.playbackContext.resume();
            }

            console.log('Cleaning up existing connections');
            await this.cleanup();
            
            // Ensure text WebSocket is connected
            if (!this.textWs || this.textWs.readyState !== WebSocket.OPEN) {
                console.log('Text WebSocket not connected, reconnecting...');
                this.textWsRetryCount = 0; // Reset retry count
                await new Promise(resolve => {
                    this.reconnectTextWebSocket();
                    // Give it some time to connect before proceeding
                    setTimeout(resolve, 1000);
                });
            }
            
            this.connectionAttempts = 0;
            let lastError = null;

            while (this.connectionAttempts < 3) {
                try {
                    this.connectionAttempts++;
                    console.log(`\nAttempting connection ${this.connectionAttempts}/3`);
                    this.updateStatus(`Connecting (attempt ${this.connectionAttempts}/3)...`, false);
                    
                    // Add a delay between retries
                    if (this.connectionAttempts > 1) {
                        const delay = 1000 * this.connectionAttempts;
                        console.log(`Waiting ${delay}ms before retry...`);
                        await new Promise(resolve => setTimeout(resolve, delay));
                    }
                    
                    await this.connectWebSocket();
                    
                    console.log('Connection successful, setting up audio stream');
                    await this.setupAudioStream();
                    
                    return;
                    
                } catch (error) {
                    console.log(`Connection attempt ${this.connectionAttempts} failed:`, error.message);
                    lastError = error;
                }
            }

            throw lastError || new Error('Failed to connect after 3 attempts');

        } catch (error) {
            console.error('Recording session failed:', error);
            this.updateStatus(`Error: ${error.message}`, false);
            await this.cleanup();
        }
    }

    async setupAudioStream() {
        console.log('Setting up audio stream');
        const stream = await navigator.mediaDevices.getUserMedia({ 
            audio: {
                sampleRate: 16000,
                channelCount: 1,
                echoCancellation: true,
                noiseSuppression: true
            }
        });
        
        this.audioContext = new AudioContext({ sampleRate: 16000 });
        const source = this.audioContext.createMediaStreamSource(stream);
        const processor = this.audioContext.createScriptProcessor(4096, 1, 1);

        source.connect(processor);
        processor.connect(this.audioContext.destination);

        processor.onaudioprocess = (e) => {
            if (this.isRecording && this.ws && this.ws.readyState === WebSocket.OPEN) {
                const audioData = e.inputBuffer.getChannelData(0);
                const pcmData = new Int16Array(audioData.length);
                for (let i = 0; i < audioData.length; i++) {
                    pcmData[i] = Math.max(-32768, Math.min(32767, audioData[i] * 32768));
                }
                
                const base64Data = btoa(String.fromCharCode(...new Uint8Array(pcmData.buffer)));
                this.ws.send(JSON.stringify({
                    type: 'audio',
                    data: base64Data
                }));
            }
        };

        this.isRecording = true;
        this.updateStatus('Recording...', true);
    }

    async cleanup() {
        this.isRecording = false;
        this.isPlaying = false;
        this.isConnecting = false;
        this.connectionAttempts = 0;
        this.audioQueue = [];
        
        if (this.ws) {
            try {
                console.log('Closing main WebSocket connection');
                this.ws.close(1000, 'User initiated cleanup');
            } catch (e) {
                console.error('Error closing WebSocket:', e);
            }
            this.ws = null;
        }
        
        if (this.audioContext) {
            try {
                console.log('Closing audio context');
                await this.audioContext.close();
            } catch (e) {
                console.error('Error closing audio context:', e);
            }
            this.audioContext = null;
        }

        // For the text WebSocket, we want to keep it alive
        // Only reconnect if it's not working
        if (!this.textWs || this.textWs.readyState !== WebSocket.OPEN) {
            console.log('Text WebSocket not properly connected, reconnecting');
            
            // Clean up existing connection first
            if (this.textWs) {
                try {
                    this.textWs.onclose = null; // Remove the onclose handler
                    this.textWs.close();
                } catch (e) {
                    console.error('Error closing text WebSocket:', e);
                }
                this.textWs = null;
            }
            
            // Clear any existing keep-alive interval
            if (this.keepAliveInterval) {
                clearInterval(this.keepAliveInterval);
                this.keepAliveInterval = null;
            }
            
            this.textWsConnecting = false;
            this.textWsRetryCount = 0; // Reset retry count
            
            // Create a new connection
            setTimeout(() => this.connectTextWebSocket(), 500);
        } else {
            console.log('Text WebSocket is open, sending keep-alive');
            try {
                // Send a keep-alive message to ensure the connection is still active
                this.textWs.send(JSON.stringify({
                    type: 'keep-alive',
                    clientId: this.clientId,
                    timestamp: Date.now(),
                    context: 'cleanup'
                }));
                this.lastKeepAliveTime = Date.now();
            } catch (e) {
                console.error('Error sending keep-alive message:', e);
                // If we can't send a message, reconnect
                this.reconnectTextWebSocket();
            }
        }
    }

    async stopRecording() {
        await this.cleanup();
        this.updateStatus('Stopped', false);
    }

    sendInterrupt() {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({
                type: 'interrupt'
            }));
        }
    }

    async playNextChunk() {
        if (this.isPlaying || this.audioQueue.length === 0) return;
        
        this.isPlaying = true;
        const arrayBuffer = this.audioQueue.shift();
        
        try {
            const audioBuffer = await this.playbackContext.decodeAudioData(arrayBuffer);
            const source = this.playbackContext.createBufferSource();
            this.currentSource = source;
            const gainNode = this.playbackContext.createGain();
            
            source.buffer = audioBuffer;
            source.connect(gainNode);
            gainNode.connect(this.playbackContext.destination);
            
            source.onended = () => {
                this.isPlaying = false;
                this.currentSource = null;
                source.onended = null;
                
                if (this.audioQueue.length === 0 && !this.isPlaying) {
                    console.log('Last audio chunk finished playing');
                    this.updateStatus('Connected', true);
                    
                    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
                        console.log('Sending playback_complete signal to backend');
                        this.ws.send(JSON.stringify({
                            type: 'playback_complete'
                        }));
                        
                        // Ensure text WebSocket is active and reconnect if needed
                        this.ensureTextWebSocketActive();
                        
                        // Also notify the text WebSocket about playback completion
                        // This helps the backend keep track of the active text WebSocket
                        if (this.textWs && this.textWs.readyState === WebSocket.OPEN) {
                            try {
                                console.log('Notifying text WebSocket about playback completion');
                                this.textWs.send(JSON.stringify({
                                    type: 'playback_complete_notification',
                                    clientId: this.clientId
                                }));
                            } catch (e) {
                                console.error('Error sending playback notification to text WebSocket:', e);
                            }
                        }
                    }
                } else if (this.audioQueue.length > 0) {
                    this.playNextChunk();
                }
            };
            
            source.start(0);
            
        } catch (error) {
            console.error('Error playing audio chunk:', error);
            this.isPlaying = false;
            this.currentSource = null;
            if (this.audioQueue.length === 0 && !this.isPlaying) {
                if (this.ws && this.ws.readyState === WebSocket.OPEN) {
                    console.log('Sending playback_complete signal after error');
                    this.ws.send(JSON.stringify({
                        type: 'playback_complete'
                    }));
                    
                    // Ensure text WebSocket is active even after error
                    this.ensureTextWebSocketActive();
                    
                    // Also notify the text WebSocket about playback completion after error
                    if (this.textWs && this.textWs.readyState === WebSocket.OPEN) {
                        try {
                            console.log('Notifying text WebSocket about playback completion (after error)');
                            this.textWs.send(JSON.stringify({
                                type: 'playback_complete_notification',
                                clientId: this.clientId,
                                hadError: true
                            }));
                        } catch (e) {
                            console.error('Error sending playback notification to text WebSocket:', e);
                        }
                    }
                }
            } else if (this.audioQueue.length > 0) {
                this.playNextChunk();
            }
        }
    }
    
    // Helper method to ensure text WebSocket is active
    ensureTextWebSocketActive() {
        if (this.textWs && this.textWs.readyState === WebSocket.OPEN) {
            console.log('Sending keep-alive after playback completion');
            try {
                // Send a structured keep-alive message that includes the client ID
                // This helps the backend associate this text WebSocket with the correct client
                this.textWs.send(JSON.stringify({
                    type: 'keep-alive',
                    clientId: this.clientId,
                    timestamp: Date.now()
                }));
                this.lastKeepAliveTime = Date.now();
            } catch (e) {
                console.error('Error sending keep-alive:', e);
                this.reconnectTextWebSocket();
            }
        } else {
            // If text WebSocket is not open, reconnect it
            console.log('Text WebSocket not open after playback, reconnecting');
            this.textWsRetryCount = 0; // Reset retry count
            this.reconnectTextWebSocket();
        }
    }

    // Add this method to register the text WebSocket with the main WebSocket
    registerTextWebSocket() {
        if (this.ws && this.ws.readyState === WebSocket.OPEN && 
            this.textWs && this.textWs.readyState === WebSocket.OPEN) {
            console.log('Registering text WebSocket with main WebSocket');
            try {
                this.ws.send(JSON.stringify({
                    type: 'register_text_websocket',
                    clientId: this.clientId
                }));
            } catch (e) {
                console.error('Error registering text WebSocket:', e);
            }
        }
    }
}

// Expose AudioStreamer globally for the visualizer to access
if (typeof window !== 'undefined') {
    window.AudioStreamer = AudioStreamer;
} 