import React, { createContext, useContext, useEffect, useState } from 'react';
import { AudioStreamer } from '../services/audioStreamer';
import { PythonEditor } from '../utils/editor-component';

const AudioContext = createContext();

export const AudioProvider = ({ children }) => {
    const [audioStreamer, setAudioStreamer] = useState(null);
    const [isRecording, setIsRecording] = useState(false);
    const [status, setStatus] = useState('Disconnected');
    const [messages, setMessages] = useState([]);

    useEffect(() => {
        // Create audio streamer immediately without waiting for editor
        const streamer = new AudioStreamer('localhost:8000');
        
        streamer.displayMessage = (message) => {
            setMessages(prev => [...prev, message]);
            
            try {
                const parsedMessage = typeof message === 'string' ? JSON.parse(message) : message;
                if (parsedMessage.operation === 'CODE_GENERATION' && parsedMessage.details) {
                    // Try to get editor element when needed
                    const editorElement = document.getElementById('editor');
                    if (editorElement) {
                        const editor = new PythonEditor();
                        editor.insertLLMCode(parsedMessage.details);
                    }
                }
            } catch (error) {
                console.log('Regular message:', message);
            }
        };

        streamer.updateStatus = (message, isConnected) => {
            setStatus(message);
        };

        setAudioStreamer(streamer);

        return () => {
            streamer.cleanup();
        };
    }, []);

    const startRecording = async () => {
        console.log('Start recording called, audioStreamer:', audioStreamer);
        if (audioStreamer) {
            try {
                await audioStreamer.startRecording();
                setIsRecording(true);
                console.log('Recording started successfully');
            } catch (error) {
                console.error('Error starting recording:', error);
            }
        } else {
            console.warn('AudioStreamer not initialized yet');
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
            messages,
            startRecording,
            stopRecording,
            sendInterrupt
        }}>
            {children}
        </AudioContext.Provider>
    );
};

export const useAudio = () => useContext(AudioContext); 