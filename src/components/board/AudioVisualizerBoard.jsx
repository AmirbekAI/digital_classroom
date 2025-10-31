import React, { useEffect, useState, useRef } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { SpeakerHigh, Microphone, Play, Stop, X } from "@phosphor-icons/react";
import { useAudio } from '../../contexts/AudioContext';

const colors = {
  mint: 'rgb(110, 237, 200)',
  navy: 'rgb(43, 72, 111)',
  white: 'rgb(255, 255, 255)',
  lightGray: 'rgba(43, 72, 111, 0.05)',
  darkGray: 'rgba(43, 72, 111, 0.1)',
  shadow: 'rgba(43, 72, 111, 0.1)'
};

const BoardWindow = styled.div`
  background: ${colors.white};
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  position: relative;
  touch-action: none;
  backdrop-filter: blur(8px);
  border: 1px solid rgba(43, 72, 111, 0.1);
  box-shadow: 0 4px 12px ${colors.shadow};
  overflow: hidden;
`;

const BoardContent = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: ${colors.lightGray};
  padding: 16px;
  flex: 1;
`;

const VisualizerContainer = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const VisualizerRings = styled.div`
  position: relative;
  width: 200px;
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const VisualizerCircle = styled(motion.div)`
  width: 200px;
  height: 200px;
  border-radius: 50%;
  background: ${colors.mint};
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 20px rgba(110, 237, 200, 0.5);
  position: relative;
  z-index: 2;
`;

const Ring = styled(motion.div)`
  position: absolute;
  border-radius: 50%;
  border: 2px solid ${colors.mint};
  opacity: 0.8;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  margin: auto;
`;

const IconContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
`;

const StatusContainer = styled.div`
  position: absolute;
  top: 20px;
  right: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const StatusIndicator = styled.div`
  font-size: 0.8rem;
  color: ${colors.navy};
  background: rgba(255, 255, 255, 0.7);
  padding: 4px 8px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 6px;
`;

const StatusDot = styled.div`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: ${props => props.active ? '#4CAF50' : '#F44336'};
`;

const ControlsContainer = styled.div`
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 24px;
  width: 100%;
`;

const ControlButton = styled(motion.button)`
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${props => props.disabled ? colors.darkGray : props.$color || colors.navy};
  color: ${colors.white};
  border: none;
  border-radius: 8px;
  padding: 10px 16px;
  font-size: 14px;
  font-weight: 500;
  cursor: ${props => props.disabled ? 'not-allowed' : 'pointer'};
  opacity: ${props => props.disabled ? 0.6 : 1};
  box-shadow: 0 2px 4px rgba(43, 72, 111, 0.2);
  transition: all 0.2s ease;

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(43, 72, 111, 0.3);
  }

  svg {
    margin-right: 8px;
  }
`;

const ErrorMessage = styled.div`
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(244, 67, 54, 0.1);
  border: 1px solid rgba(244, 67, 54, 0.3);
  color: #d32f2f;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 0.9rem;
  max-width: 80%;
  text-align: center;
  display: ${props => props.visible ? 'block' : 'none'};
`;

const RetryButton = styled.button`
  background: #d32f2f;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 4px 8px;
  margin-top: 8px;
  cursor: pointer;
  font-size: 0.8rem;
  &:hover {
    background: #b71c1c;
  }
`;

const SmallButton = styled.button`
  background: ${props => props.color || colors.navy};
  color: white;
  border: none;
  border-radius: 4px;
  padding: 2px 6px;
  font-size: 0.7rem;
  margin-left: 6px;
  cursor: pointer;
  &:hover {
    opacity: 0.8;
  }
`;

const AudioVisualizerBoard = () => {
  const { 
    isRecording, 
    status, 
    connectionError, 
    textWsConnected, 
    startRecording, 
    stopRecording, 
    sendInterrupt, 
    reconnectTextWebSocket,
    audioStreamer 
  } = useAudio();
  
  const [audioLevel, setAudioLevel] = useState(0);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const micStreamRef = useRef(null);
  const animationFrameRef = useRef(null);
  const [isAudioActive, setIsAudioActive] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Initialize audio analyzer for microphone input
  useEffect(() => {
    const initAudioAnalyzer = async () => {
      try {
        // Create audio context
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        audioContextRef.current = audioContext;
        
        // Create analyzer
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        analyserRef.current = analyser;
        
        // Get microphone stream
        const stream = await navigator.mediaDevices.getUserMedia({ 
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true
          } 
        });
        micStreamRef.current = stream;
        
        // Connect stream to analyzer
        const source = audioContext.createMediaStreamSource(stream);
        source.connect(analyser);
        
        // Start visualization loop
        visualize();
      } catch (error) {
        console.error('Error initializing audio analyzer:', error);
      }
    };
    
    initAudioAnalyzer();
    
    // Set up listener for audio activity from AudioStreamer
    const handleAudioActivity = (level) => {
      // When audio is playing through speakers, boost the visualization
      if (level > 0) {
        setAudioLevel(Math.max(level, 0.3));
        setIsAudioActive(true);
        
        // Reset after a short delay if no more updates
        clearTimeout(window.audioActivityTimeout);
        window.audioActivityTimeout = setTimeout(() => {
          setIsAudioActive(false);
        }, 500);
      }
    };
    
    // Add global event listener for audio activity
    window.addEventListener('audioActivity', (e) => handleAudioActivity(e.detail.level));
    
    return () => {
      // Clean up
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach(track => track.stop());
      }
      
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
      
      window.removeEventListener('audioActivity', handleAudioActivity);
      clearTimeout(window.audioActivityTimeout);
    };
  }, []);
  
  // Connect to AudioStreamer's playback
  useEffect(() => {
    // Patch the AudioStreamer's playNextChunk method to emit audio activity events
    if (window.audioStreamerPatched) return;
    
    const originalPlayNextChunk = window.AudioStreamer?.prototype?.playNextChunk;
    if (originalPlayNextChunk) {
      window.AudioStreamer.prototype.playNextChunk = async function() {
        if (this.isPlaying || this.audioQueue.length === 0) return;
        
        this.isPlaying = true;
        const arrayBuffer = this.audioQueue.shift();
        
        try {
          const audioBuffer = await this.playbackContext.decodeAudioData(arrayBuffer);
          const source = this.playbackContext.createBufferSource();
          this.currentSource = source;
          const gainNode = this.playbackContext.createGain();
          
          // Add analyzer for visualization without disrupting the original audio flow
          const analyser = this.playbackContext.createAnalyser();
          analyser.fftSize = 256;
          
          source.buffer = audioBuffer;
          source.connect(gainNode);
          
          // Connect to analyzer as a side branch (not affecting the main audio path)
          gainNode.connect(analyser);
          
          // Maintain original connection to destination
          gainNode.connect(this.playbackContext.destination);
          
          // Analyze audio during playback
          const bufferLength = analyser.frequencyBinCount;
          const dataArray = new Uint8Array(bufferLength);
          
          const updateVisualization = () => {
            if (!this.isPlaying) return;
            
            analyser.getByteFrequencyData(dataArray);
            
            // Calculate average level
            let sum = 0;
            for (let i = 0; i < bufferLength; i++) {
              sum += dataArray[i];
            }
            
            const average = sum / bufferLength;
            const normalizedLevel = average / 255; // Normalize to 0-1
            
            // Dispatch event for visualization
            window.dispatchEvent(new CustomEvent('audioActivity', { 
              detail: { level: normalizedLevel } 
            }));
            
            if (this.isPlaying) {
              requestAnimationFrame(updateVisualization);
            }
          };
          
          updateVisualization();
          
          // Keep the original onended handler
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
      };
      
      window.audioStreamerPatched = true;
      console.log('AudioStreamer patched for visualization');
    }
  }, []);
  
  // Also patch the setupAudioStream method to add visualization for microphone input
  useEffect(() => {
    if (window.audioStreamerInputPatched) return;
    
    const originalSetupAudioStream = window.AudioStreamer?.prototype?.setupAudioStream;
    if (originalSetupAudioStream) {
      window.AudioStreamer.prototype.setupAudioStream = async function() {
        console.log('Setting up audio stream with visualization');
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
        
        // Add analyzer for visualization
        const analyser = this.audioContext.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);

        // Maintain original connections
        source.connect(processor);
        processor.connect(this.audioContext.destination);

        // Set up visualization
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        
        const updateVisualization = () => {
          if (!this.isRecording) return;
          
          analyser.getByteFrequencyData(dataArray);
          
          // Calculate average level
          let sum = 0;
          for (let i = 0; i < bufferLength; i++) {
            sum += dataArray[i];
          }
          
          const average = sum / bufferLength;
          const normalizedLevel = average / 255; // Normalize to 0-1
          
          // Dispatch event for visualization
          window.dispatchEvent(new CustomEvent('audioActivity', { 
            detail: { level: normalizedLevel } 
          }));
          
          if (this.isRecording) {
            requestAnimationFrame(updateVisualization);
          }
        };
        
        updateVisualization();

        // Original audio processing logic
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
      };
      
      window.audioStreamerInputPatched = true;
      console.log('AudioStreamer input patched for visualization');
    }
  }, []);
  
  // Visualization loop for microphone
  const visualize = () => {
    if (!analyserRef.current) return;
    
    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    
    const updateLevel = () => {
      analyser.getByteFrequencyData(dataArray);
      
      // Calculate average level
      let sum = 0;
      for (let i = 0; i < bufferLength; i++) {
        sum += dataArray[i];
      }
      
      const average = sum / bufferLength;
      const normalizedLevel = average / 255; // Normalize to 0-1
      
      // Only update from microphone if we're not already showing speaker activity
      if (!isAudioActive) {
        setAudioLevel(normalizedLevel);
      }
      
      animationFrameRef.current = requestAnimationFrame(updateLevel);
    };
    
    updateLevel();
  };
  
  // Generate rings for visualization
  const generateRings = (level, count = 3) => {
    return Array.from({ length: count }).map((_, index) => {
      const size = (index + 1) * 40 * level + 200;
      return (
        <Ring 
          key={index}
          style={{ 
            width: size, 
            height: size
          }}
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.8, 0.4, 0.2]
          }}
          transition={{
            duration: 1.5,
            ease: "easeInOut",
            repeat: Infinity,
            repeatDelay: 0.2,
            delay: index * 0.2
          }}
        />
      );
    });
  };

  // Handle recording controls
  const handleStartRecording = async () => {
    setIsProcessing(true);
    try {
      await startRecording();
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStopRecording = async () => {
    setIsProcessing(true);
    try {
      await stopRecording();
    } finally {
      setIsProcessing(false);
    }
  };

  const handleInterrupt = () => {
    sendInterrupt();
  };

  const handleRetryConnection = () => {
    if (audioStreamer) {
      // Close any existing connections and retry
      audioStreamer.cleanup();
      setTimeout(() => {
        handleStartRecording();
      }, 1000);
    }
  };

  const handleReconnectTextWs = () => {
    reconnectTextWebSocket();
  };

  return (
    <BoardWindow>
      <BoardContent>
        <VisualizerContainer>
          <VisualizerRings>
            {generateRings(audioLevel)}
            <VisualizerCircle
              animate={{
                scale: 1 + audioLevel * 0.3
              }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 10
              }}
            >
              <IconContainer>
                <Microphone 
                  size={40} 
                  weight="duotone" 
                  color={colors.white}
                  style={{ opacity: isRecording ? 1 : 0.5 }} 
                />
                <SpeakerHigh 
                  size={40} 
                  weight="duotone" 
                  color={colors.white}
                  style={{ opacity: isAudioActive ? 1 : 0.5 }} 
                />
              </IconContainer>
            </VisualizerCircle>
          </VisualizerRings>
        </VisualizerContainer>

        <ControlsContainer>
          <ControlButton 
            $color="#4CAF50"
            onClick={handleStartRecording}
            disabled={isRecording || isProcessing}
            whileTap={{ scale: 0.95 }}
          >
            <Play weight="fill" size={18} /> Start Recording
          </ControlButton>
          
          <ControlButton 
            $color="#F44336"
            onClick={handleStopRecording}
            disabled={!isRecording || isProcessing}
            whileTap={{ scale: 0.95 }}
          >
            <Stop weight="fill" size={18} /> Stop Recording
          </ControlButton>
          
          <ControlButton 
            $color="#FF9800"
            onClick={handleInterrupt}
            disabled={!isRecording}
            whileTap={{ scale: 0.95 }}
          >
            <X weight="bold" size={18} /> Interrupt
          </ControlButton>
        </ControlsContainer>
        
        <StatusContainer>
          <StatusIndicator>
            <StatusDot active={isRecording || isAudioActive} />
            {status}
          </StatusIndicator>
          
          <StatusIndicator>
            <StatusDot active={textWsConnected} />
            Text Connection: {textWsConnected ? 'Connected' : 'Disconnected'}
            {!textWsConnected && (
              <SmallButton 
                color="#4CAF50" 
                onClick={handleReconnectTextWs}
              >
                Reconnect
              </SmallButton>
            )}
          </StatusIndicator>
        </StatusContainer>

        {connectionError && (
          <ErrorMessage visible={!!connectionError}>
            {connectionError}
            <div>
              <RetryButton onClick={handleRetryConnection}>
                Retry Connection
              </RetryButton>
            </div>
          </ErrorMessage>
        )}
      </BoardContent>
    </BoardWindow>
  );
};

export default AudioVisualizerBoard; 