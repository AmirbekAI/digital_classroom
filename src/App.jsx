import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import Board from './components/board/Board';
import Dock from './components/layout/Dock';

import GlobalStyles from './styles/GlobalStyles';
import NotesBoard from './components/board/NotesBoard';
import PythonEditorBoard from './components/board/PythonEditorBoard';
import AudioVisualizerBoard from './components/board/AudioVisualizerBoard';
import WelcomeScreen from './components/common/WelcomeScreen';
import LoadingIndicator from './components/common/LoadingIndicator';
import { LayoutProvider, useLayout } from './contexts/LayoutContext';
import WindowManager from './components/layout/WindowManager';
import { AudioProvider, useAudio } from './contexts/AudioContext';

const AppContainer = styled.div`
  width: 100vw;
  height: 100vh;
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%);
`;

const WindowManagerWrapper = ({ nodes, edges, setNodes, setEdges, notes }) => {
  const { activeWindows, addWindow, removeWindow } = useLayout();
  
  const [iconPosition, setIconPosition] = useState(null);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  const [showWelcome, setShowWelcome] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if first-time user
    const hasSeenWelcome = localStorage.getItem('welcomeScreenSeen');
    if (!hasSeenWelcome) {
      setShowWelcome(true);
    }
    
    // Simulate loading time
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);
    
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    console.log("Notes in WindowManagerWrapper:", notes);
  }, [notes]);

  useEffect(() => {
    if (!activeWindows.includes('quadBoard')) {
      addWindow('quadBoard');
    }
  }, []);

  useEffect(() => {
    console.log('WindowManagerWrapper - activeWindows changed:', activeWindows);
  }, [activeWindows]);

  const toggleWindow = (windowId) => {
    console.log('toggleWindow called with:', windowId);
    if (activeWindows.includes(windowId)) {
      removeWindow(windowId);
    } else {
      addWindow(windowId);
    }
  };

  console.log("WindowManagerWrapper received notes:", notes);

  if (isLoading) {
    return <LoadingIndicator message="Initializing QuadBoard..." />;
  }

  return (
    <>
      {showWelcome && (
        <WelcomeScreen onClose={() => setShowWelcome(false)} />
      )}
      <WindowManager>
        {activeWindows.includes('quadBoard') && (
          <Board 
            windowId="quadBoard"
            notes={notes || []}
            onMinimize={() => toggleWindow('quadBoard')}
            iconPosition={iconPosition}
          />
        )}
        {activeWindows.includes('pythonEditor') && (
          <PythonEditorBoard
            windowId="pythonEditor"
            onMinimize={() => toggleWindow('pythonEditor')}
            iconPosition={iconPosition}
          />
        )}
        {activeWindows.includes('audioVisualizer') && (
          <AudioVisualizerBoard
            windowId="audioVisualizer"
            onMinimize={() => toggleWindow('audioVisualizer')}
            iconPosition={iconPosition}
          />
        )}
        {activeWindows.includes('window7') && (
          <div 
            windowId="window7"
            style={{ display: 'flex', height: '100%' }}
          >
            <div style={{ flex: 1 }}>
              <NotesBoard
                nodes={nodes}
                edges={edges}
                setNodes={setNodes}
                setEdges={setEdges}
                onMinimize={() => toggleWindow('window7')}
                iconPosition={iconPosition}
                setReactFlowInstance={setReactFlowInstance}
              />
            </div>
          </div>
        )}
      </WindowManager>
      
      <Dock 
        activeWindows={activeWindows} 
        toggleWindow={toggleWindow}
        setIconPosition={setIconPosition}
      />
    </>
  );
};

function App() {
  const [error, setError] = useState(null);
  const [nodes, setNodes] = useState([]);  // Single source of truth for nodes
  const [edges, setEdges] = useState([]); 
  const [notes, setNotes] = useState([]);  // Single source of truth for edges

  return (
    <LayoutProvider>
      <AudioProvider setNodes={setNodes} setEdges={setEdges} setNotes={setNotes}>
        <AppContainer>
          <GlobalStyles />
          <WindowManagerWrapper 
            nodes={nodes}
            edges={edges}
            setNodes={setNodes}
            setEdges={setEdges}
            notes={notes}
          />
        </AppContainer>
      </AudioProvider>
    </LayoutProvider>
  );
}

export default App; 