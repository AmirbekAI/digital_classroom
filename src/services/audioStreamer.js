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
        
        // Initialize text websocket
        this.connectTextWebSocket();
    }

    async connectTextWebSocket() {
        const wsUrl = `ws://${this.wsHost}/ws/text/${this.clientId}`;
        console.log('Creating text WebSocket connection to:', wsUrl);
        
        this.textWs = new WebSocket(wsUrl);
        
        this.textWs.onopen = () => {
            console.log('Text WebSocket connected');
            // Send an initial message to keep the connection alive
            this.textWs.send('init');
        };

        this.textWs.onmessage = (event) => {
            console.log('Received text data:', event.data);
            try {
                const message = typeof event.data === 'string' ? event.data : JSON.parse(event.data);
                console.log('Parsed message:', message);
                this.displayMessage(message);
            } catch (error) {
                console.error('Error processing text message:', error);
                this.displayMessage(event.data);
            }
        };

        this.textWs.onclose = () => {
            console.log('Text WebSocket closed, attempting to reconnect...');
            setTimeout(() => this.connectTextWebSocket(), 1000);
        };

        this.textWs.onerror = (error) => {
            console.error('Text WebSocket error:', error);
        };
    }

    displayMessage(message) {
        console.log('Message received:', message);
        
        try {
            // If message is a string, try to parse it as JSON
            const parsedMessage = typeof message === 'string' ? JSON.parse(message) : message;
            
            // Check if the message is a code generation operation
            if (parsedMessage.operation === 'CODE_GENERATION' && parsedMessage.details && this.pythonEditor) {
                // Insert the code into the editor
                this.pythonEditor.insertLLMCode(parsedMessage.details);
            } else if (parsedMessage.operation === 'NOTES' && parsedMessage.details){
                console.log(parsedMessage.details)
            }
        } catch (error) {
            // If parsing fails, treat it as a regular message
            console.log('Regular message:', message);
        }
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
                }
            });
            console.log('Server response:', response.status);
            if (!response.ok) {
                throw new Error(`Server returned ${response.status}`);
            }
            return true;
        } catch (error) {
            console.error('Server check failed:', error);
            console.log('Proceeding with WebSocket connection attempt...');
            return true;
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
                    console.log('WebSocket connection closed:', event);
                    clearTimeout(connectionTimeout);
                    this.isConnecting = false;
                    this.ws = null;
                    reject(new Error('Connection closed'));
                };

                this.ws.onerror = (error) => {
                    console.error('WebSocket error:', error);
                    clearTimeout(connectionTimeout);
                    this.isConnecting = false;
                    this.ws = null;
                    reject(new Error('Connection error'));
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
            await this.checkServer().catch(console.error);
            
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
            
            this.connectionAttempts = 0;
            let lastError = null;

            while (this.connectionAttempts < 3) {
                try {
                    this.connectionAttempts++;
                    console.log(`\nAttempting connection ${this.connectionAttempts}/3`);
                    this.updateStatus(`Connecting (attempt ${this.connectionAttempts}/3)...`, false);
                    await this.connectWebSocket();
                    
                    console.log('Connection successful, setting up audio stream');
                    await this.setupAudioStream();
                    return;
                    
                } catch (error) {
                    console.log(`Connection attempt ${this.connectionAttempts} failed:`, error.message);
                    lastError = error;
                    if (this.connectionAttempts < 3) {
                        console.log('Waiting before retry...');
                        await new Promise(resolve => setTimeout(resolve, 1000));
                    }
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
            this.ws.close();
            this.ws = null;
        }
        
        if (this.audioContext) {
            await this.audioContext.close();
            this.audioContext = null;
        }

        if (this.textWs) {
            this.textWs.close();
            this.textWs = null;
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
                }
            } else if (this.audioQueue.length > 0) {
                this.playNextChunk();
            }
        }
    }
} 