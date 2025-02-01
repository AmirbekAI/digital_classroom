import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import Board from './components/board/Board';
import Dock from './components/layout/Dock';

import GlobalStyles from './styles/GlobalStyles';
import NotesBoard from './components/board/NotesBoard';
import PythonEditorBoard from './components/board/PythonEditorBoard';
import { LayoutProvider, useLayout } from './contexts/LayoutContext';
import WindowManager from './components/layout/WindowManager';
import { AudioProvider, useAudio } from './contexts/AudioContext';
import VoiceControls from './components/common/VoiceControls';


const AppContainer = styled.div`
  width: 100vw;
  height: 100vh;
  position: relative;
  overflow: hidden;
`;

const WindowManagerWrapper = () => {
  const { activeWindows, addWindow, removeWindow } = useLayout();
  const { notes } = useAudio();
  const [iconPosition, setIconPosition] = useState(null);
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [chatHistory, setChatHistory] = useState([]);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);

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

  const updateChat = (message) => {
    setChatHistory(prev => [...prev, message]);
  };

  console.log("WindowManagerWrapper received notes:", notes);

  return (
    <>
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
     
      <VoiceControls />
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

  return (
    <LayoutProvider>
      <AudioProvider>
        <AppContainer>
          <GlobalStyles />
          <WindowManagerWrapper 
            
          />
        </AppContainer>
      </AudioProvider>
    </LayoutProvider>
  );
}

export default App; 