import React, { createContext, useContext, useEffect, useState } from 'react';
import { AudioStreamer } from '../services/audioStreamer';

const AudioContext = createContext();

export const AudioProvider = ({ children }) => {
    const [audioStreamer, setAudioStreamer] = useState(null);
    const [isRecording, setIsRecording] = useState(false);
    const [status, setStatus] = useState('Disconnected');
    const [messages, setMessages] = useState([]);

    useEffect(() => {
        const streamer = new AudioStreamer('localhost:8000');
        
        // Override the displayMessage method
        streamer.displayMessage = (message) => {
            setMessages(prev => [...prev, message]);
        };

        // Override the updateStatus method
        streamer.updateStatus = (message, isConnected) => {
            setStatus(message);
        };

        setAudioStreamer(streamer);

        return () => {
            streamer.cleanup();
        };
    }, []);

    const startRecording = async () => {
        if (audioStreamer) {
            await audioStreamer.startRecording();
            setIsRecording(true);
        }
    };

    const stopRecording = async () => {
        if (audioStreamer) {
            await audioStreamer.stopRecording();
            setIsRecording(false);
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