import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import Board from './components/board/Board';
import InputWindow from './components/common/Input/InputWindow';
import Dock from './components/layout/Dock';
import { generateNotes } from './services/openai';
import GlobalStyles from './styles/GlobalStyles';
import NotesBoard from './components/board/NotesBoard';
import PythonEditorBoard from './components/board/PythonEditorBoard';
import { LayoutProvider, useLayout } from './contexts/LayoutContext';
import WindowManager from './components/layout/WindowManager';
import { AudioProvider } from './contexts/AudioContext';
import VoiceControls from './components/common/VoiceControls';


const AppContainer = styled.div`
  width: 100vw;
  height: 100vh;
  position: relative;
  overflow: hidden;
`;

const WindowManagerWrapper = ({ notes, handleTextSubmit, error }) => {
  const { activeWindows, addWindow, removeWindow } = useLayout();
  const [iconPosition, setIconPosition] = useState(null);
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [chatHistory, setChatHistory] = useState([]);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);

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
            notes={notes} 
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
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState(null);

  const handleTextSubmit = async (text) => {
    try {
      setError(null);
      console.log("Submitting text:", text);
      const generatedNotes = await generateNotes(text);
      console.log("Generated notes:", generatedNotes);
      setNotes(prevNotes => {
        const newNotes = [...prevNotes, ...generatedNotes];
        console.log("Updated notes state:", newNotes);
        return newNotes;
      });
    } catch (error) {
      console.error('Error:', error);
      setError('Failed to generate notes. Please try again.');
    }
  };

  return (
    <LayoutProvider>
      <AudioProvider>
        <AppContainer>
          <GlobalStyles />
          <WindowManagerWrapper 
            notes={notes}
            handleTextSubmit={handleTextSubmit}
            error={error}
          />
        </AppContainer>
      </AudioProvider>
    </LayoutProvider>
  );
}

export default App; 