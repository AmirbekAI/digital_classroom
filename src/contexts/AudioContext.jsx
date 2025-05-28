import React, { createContext, useContext, useEffect, useState } from 'react';
import { AudioStreamer } from '../services/audioStreamer';
import { PythonEditor } from '../utils/editor-component';
import { createGraphFromLLMData } from '../utils/graphGenerator';

const AudioContext = createContext();

export const AudioProvider = ({ children, setNodes, setEdges, setNotes }) => {
    const [audioStreamer, setAudioStreamer] = useState(null);
    const [isRecording, setIsRecording] = useState(false);
    const [status, setStatus] = useState('Disconnected');
    
    

    useEffect(() => {
        // Create audio streamer immediately without waiting for editor
        const streamer = new AudioStreamer('localhost:8000');
        
        streamer.displayMessage = (message) => {
            
            try {
                const parsedMessage = typeof message === 'string' ? JSON.parse(message) : message;
                console.log("Processing message in AudioContext:", parsedMessage);
                
                if (parsedMessage.operation === 'CODE_GENERATION' && parsedMessage.details) {
                    const editorElement = document.getElementById('editor');
                    if (editorElement) {
                        const editor = new PythonEditor();
                        editor.insertLLMCode(parsedMessage.details);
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
            startRecording,
            stopRecording,
            sendInterrupt,
            audioStreamer
        }}>
            {children}
        </AudioContext.Provider>
    );
};

export const useAudio = () => useContext(AudioContext); 