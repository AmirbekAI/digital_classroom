import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { AudioStreamer } from '../services/audioStreamer';
import { getGlobalEditorInstance } from '../utils/editor-component';
import { createGraphFromLLMData } from '../utils/graphGenerator';

const AudioContext = createContext();

export const AudioProvider = ({ children, setNodes, setEdges, setNotes }) => {
    const [audioStreamer, setAudioStreamer] = useState(null);
    const [isRecording, setIsRecording] = useState(false);
    const [status, setStatus] = useState('Disconnected');
    const [connectionError, setConnectionError] = useState(null);
    const [textWsConnected, setTextWsConnected] = useState(false);
    
    // Simple function to reconnect the text WebSocket
    const reconnectTextWebSocket = useCallback(() => {
        if (audioStreamer) {
            console.log('Attempting to reconnect text WebSocket from context');
            audioStreamer.reconnectTextWebSocket();
        }
    }, [audioStreamer]);
    
    useEffect(() => {
        // Create audio streamer immediately without waiting for editor
        const streamer = new AudioStreamer('localhost:8000');
        
        streamer.displayMessage = (message) => {
            try {
                // Handle different message formats
                let parsedMessage;
                if (typeof message === 'string') {
                    try {
                        parsedMessage = JSON.parse(message);
                    } catch (e) {
                        // If it's not JSON, use it as is
                        parsedMessage = { message: message };
                    }
                } else {
                    parsedMessage = message;
                }
                
                console.log("Processing message in AudioContext:", parsedMessage);
                setTextWsConnected(true);
                
                if (parsedMessage.operation === 'CODE_GENERATION' && parsedMessage.details) {
                    const editorElement = document.getElementById('editor');
                    if (editorElement) {
                        // Use the global editor instance instead of creating a new one
                        const editor = getGlobalEditorInstance();
                        if (editor) {
                            editor.insertLLMCode(parsedMessage.details);
                        } else {
                            console.warn('No global editor instance found');
                        }
                    }
                } else if (parsedMessage.operation === 'NOTES' && parsedMessage.result) {
                    // Convert the result string into a note object
                    const noteContent = parsedMessage.result;
                    const newNote = {
                        content: noteContent,
                        position: { x: 0, y: 0 }, // Default position
                        color: '#6EEDC8' // Default color (mint)
                    };
                    
                    console.log("Adding new note:", newNote);
                    setNotes(prev => {
                        const newNotes = [...prev, newNote];
                        console.log("Updated notes array:", newNotes);
                        return newNotes;
                    });
                } else if (parsedMessage.operation === "GRAPH" && parsedMessage.details) {
                    createGraphFromLLMData(parsedMessage.details, setNodes, setEdges);
                }
            } catch (error) {
                console.error('Error processing message:', error);
                console.log('Regular message:', message);
            }
        };

        streamer.updateStatus = (message, isConnected) => {
            console.log(`Status update: ${message}, connected: ${isConnected}`);
            setStatus(message);
            
            if (isConnected) {
                setConnectionError(null);
                if (message.includes('Text WebSocket')) {
                    setTextWsConnected(true);
                }
            } else if (message.startsWith('Error:')) {
                setConnectionError(message);
                if (message.includes('Text WebSocket')) {
                    setTextWsConnected(false);
                }
            }
        };

        setAudioStreamer(streamer);

        // Check server availability on mount
        const checkServerConnection = async () => {
            try {
                const response = await fetch('http://localhost:8000/', {
                    mode: 'cors',
                    headers: { 'Accept': 'application/json' }
                });
                
                if (response.ok) {
                    console.log('Server is available');
                    setConnectionError(null);
                } else {
                    console.warn('Server returned non-OK status:', response.status);
                    setConnectionError(`Server error: ${response.status}`);
                }
            } catch (error) {
                console.error('Server connection check failed:', error);
                setConnectionError('Cannot connect to server. Please ensure the backend is running.');
            }
        };
        
        checkServerConnection();
        
        // Set up a periodic check for the text WebSocket connection
        const textWsCheckInterval = setInterval(() => {
            if (streamer && streamer.textWs) {
                const isConnected = streamer.textWs.readyState === WebSocket.OPEN;
                setTextWsConnected(isConnected);
                
                if (!isConnected) {
                    console.log('Text WebSocket not connected during periodic check, reconnecting...');
                    streamer.reconnectTextWebSocket();
                } else {
                    // Send a keep-alive message to ensure the connection is active
                    try {
                        streamer.textWs.send('keep-alive');
                        console.log('Sent keep-alive from context check');
                    } catch (e) {
                        console.error('Error sending keep-alive from context:', e);
                        streamer.reconnectTextWebSocket();
                    }
                }
            }
        }, 15000); // Check every 15 seconds

        return () => {
            clearInterval(textWsCheckInterval);
            streamer.cleanup();
        };
    }, []);

    const startRecording = async () => {
        console.log('Start recording called, audioStreamer:', audioStreamer);
        if (audioStreamer) {
            try {
                setConnectionError(null);
                
                // Ensure text WebSocket is connected before starting
                if (!audioStreamer.textWs || audioStreamer.textWs.readyState !== WebSocket.OPEN) {
                    console.log('Text WebSocket not connected, reconnecting before recording');
                    audioStreamer.reconnectTextWebSocket();
                    // Wait a bit for the connection to establish
                    await new Promise(resolve => setTimeout(resolve, 1000));
                }
                
                await audioStreamer.startRecording();
                setIsRecording(true);
                console.log('Recording started successfully');
            } catch (error) {
                console.error('Error starting recording:', error);
                setConnectionError(`Failed to start recording: ${error.message}`);
            }
        } else {
            console.warn('AudioStreamer not initialized yet');
            setConnectionError('Audio system not initialized yet. Please try again.');
        }
    };

    const stopRecording = async () => {
        console.log('Stop recording called, audioStreamer:', audioStreamer);
        if (audioStreamer) {
            try {
                await audioStreamer.stopRecording();
                setIsRecording(false);
                console.log('Recording stopped successfully');
            } catch (error) {
                console.error('Error stopping recording:', error);
                setConnectionError(`Failed to stop recording: ${error.message}`);
            }
        }
    };

    const sendInterrupt = () => {
        if (audioStreamer) {
            audioStreamer.sendInterrupt();
        }
    };

    return (
        <AudioContext.Provider value={{
            isRecording,
            status,
            connectionError,
            textWsConnected,
            startRecording,
            stopRecording,
            sendInterrupt,
            reconnectTextWebSocket,
            audioStreamer
        }}>
            {children}
        </AudioContext.Provider>
    );
};

export const useAudio = () => useContext(AudioContext); 