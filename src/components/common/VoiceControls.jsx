import React from 'react';
import styled from 'styled-components';
import { useAudio } from '../../contexts/AudioContext';

const ControlsContainer = styled.div`
    position: fixed;
    bottom: 80px;
    right: 20px;
    display: flex;
    gap: 10px;
    z-index: 1000;
`;

const Button = styled.button`
    padding: 10px 20px;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    font-size: 16px;
    transition: background-color 0.3s;
    
    &:disabled {
        background-color: #cccccc;
        cursor: not-allowed;
    }
`;

const StartButton = styled(Button)`
    background-color: #4CAF50;
    color: white;
    &:hover:not(:disabled) {
        background-color: #45a049;
    }
`;

const StopButton = styled(Button)`
    background-color: #f44336;
    color: white;
    &:hover:not(:disabled) {
        background-color: #da190b;
    }
`;

const InterruptButton = styled(Button)`
    background-color: #ff9800;
    color: white;
    &:hover:not(:disabled) {
        background-color: #e68900;
    }
`;

const VoiceControls = () => {
    const { isRecording, startRecording, stopRecording, sendInterrupt } = useAudio();

    const handleStartClick = async () => {
        try {
            await startRecording();
        } catch (error) {
            console.error('Failed to start recording:', error);
        }
    };

    const handleStopClick = async () => {
        try {
            await stopRecording();
        } catch (error) {
            console.error('Failed to stop recording:', error);
        }
    };

    return (
        <ControlsContainer>
            <StartButton 
                onClick={handleStartClick} 
                disabled={isRecording}
            >
                Start Recording
            </StartButton>
            <StopButton 
                onClick={handleStopClick} 
                disabled={!isRecording}
            >
                Stop Recording
            </StopButton>
            <InterruptButton onClick={sendInterrupt}>
                Interrupt
            </InterruptButton>
        </ControlsContainer>
    );
};

export default VoiceControls; 