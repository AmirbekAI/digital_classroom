import { useState } from 'react';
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

const AppContainer = styled.div`
  width: 100vw;
  height: 100vh;
  position: relative;
  overflow: hidden;
`;

// Create a new component to handle window management
const WindowManagerWrapper = ({ notes, handleTextSubmit, error }) => {
  const { activeWindows, addWindow, removeWindow } = useLayout();
  const [iconPosition, setIconPosition] = useState(null);

  const toggleWindow = (windowId) => {
    if (activeWindows.includes(windowId)) {
      removeWindow(windowId);
    } else {
      addWindow(windowId);
    }
  };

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
        {activeWindows.includes('window7') && (
          <NotesBoard
            windowId="window7"
            onMinimize={() => toggleWindow('window7')}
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
      </WindowManager>
      <InputWindow onSubmit={handleTextSubmit} error={error} />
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
      const generatedNotes = await generateNotes(text);
      setNotes(prevNotes => [...prevNotes, ...generatedNotes]);
    } catch (error) {
      console.error('Error:', error);
      setError('Failed to generate notes. Please try again.');
    }
  };

  return (
    <LayoutProvider>
      <AppContainer>
        <GlobalStyles />
        <WindowManagerWrapper 
          notes={notes}
          handleTextSubmit={handleTextSubmit}
          error={error}
        />
      </AppContainer>
    </LayoutProvider>
  );
}

export default App; 