import React, { useEffect, useState, useRef } from 'react';
import styled from 'styled-components';
import { PythonEditor } from '../../utils/editor-component';
import 'ace-builds';
import 'ace-builds/src-noconflict/mode-python';
import 'ace-builds/src-noconflict/theme-monokai';
import 'ace-builds/src-noconflict/theme-dracula';
import 'ace-builds/src-noconflict/theme-github_dark';
import 'ace-builds/src-noconflict/theme-tomorrow_night_bright';
import 'ace-builds/src-noconflict/theme-solarized_dark';
import 'ace-builds/src-noconflict/ext-language_tools';
import Draggable from 'react-draggable';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowsOutSimple, 
  ArrowsInSimple, 
  Play, 
  Trash, 
  Copy, 
  FloppyDisk,
  Code,
  Gear,
  Keyboard,
  X,
  CaretRight
} from "@phosphor-icons/react";
import { colors, shadows, borderRadius, transitions } from '../../styles/theme';

// Define IconButton first since it's used by other components
const IconButton = styled.button`
  background: none;
  border: none;
  color: ${props => props.color || 'rgba(255, 255, 255, 0.6)'};
  cursor: pointer;
  padding: 4px;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: ${transitions.fast};
  
  &:hover {
    color: ${props => props.hoverColor || 'rgba(255, 255, 255, 0.9)'};
    background: ${props => props.hoverBg || 'rgba(80, 80, 80, 0.5)'};
  }
`;

const BoardWindow = styled.div`
  background: rgb(30, 30, 30);
  border-radius: 0;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  position: relative;
  touch-action: none;
  overflow: hidden;
  border: ${props => props.$isFullScreen ? 'none' : '1px solid rgba(30, 30, 30, 0.2)'};
  box-shadow: ${props => props.$isFullScreen ? shadows.large : shadows.medium};
  z-index: ${props => props.$isFullScreen ? '9999' : '1'};
`;

const BoardHeader = styled.div`
  padding: 0 8px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgb(37, 37, 38);
  border-bottom: 1px solid rgba(60, 60, 60, 0.6);
  position: relative;
  z-index: 10;
`;

const HeaderTitle = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
  
  svg {
    color: ${colors.mint};
  }
`;

const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

const EditorLayout = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
`;

const MainSection = styled.div`
  display: flex;
  flex: 1;
  overflow: hidden;
`;

const EditorSection = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
`;

const EditorContainer = styled.div`
  flex: 1;
  position: relative;
  overflow: hidden;
  
  #editor {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
  }
`;

const Sidebar = styled.div`
  width: 50px;
  background: rgb(37, 37, 38);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 8px;
  border-right: 1px solid rgba(60, 60, 60, 0.6);
`;

const SidebarIcon = styled(IconButton)`
  width: 40px;
  height: 40px;
  margin-bottom: 4px;
  color: rgba(255, 255, 255, 0.6);
  
  &:hover {
    color: rgba(255, 255, 255, 0.9);
  }
  
  &.active {
    color: ${colors.mint};
    border-left: 2px solid ${colors.mint};
    background: rgba(110, 237, 200, 0.1);
  }
`;

const TabsBar = styled.div`
  display: flex;
  background: rgb(45, 45, 45);
  border-bottom: 1px solid rgba(60, 60, 60, 0.6);
  height: 36px;
  overflow-x: auto;
  
  &::-webkit-scrollbar {
    height: 0;
    display: none;
  }
`;

const Tab = styled.div`
  display: flex;
  align-items: center;
  padding: 0 12px;
  height: 100%;
  font-size: 13px;
  color: ${props => props.$isActive ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 255, 255, 0.5)'};
  background: ${props => props.$isActive ? 'rgb(30, 30, 30)' : 'transparent'};
  border-right: 1px solid rgba(60, 60, 60, 0.6);
  cursor: pointer;
  user-select: none;
  white-space: nowrap;
  
  &:hover {
    background: ${props => props.$isActive ? 'rgb(30, 30, 30)' : 'rgba(60, 60, 60, 0.3)'};
  }
`;

const EditorToolbar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 8px;
  height: 36px;
  background: rgb(37, 37, 38);
  border-bottom: 1px solid rgba(60, 60, 60, 0.6);
`;

const ToolbarGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ThemeSelector = styled.select`
  background: rgba(60, 60, 60, 0.5);
  color: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(80, 80, 80, 0.5);
  border-radius: 3px;
  padding: 2px 6px;
  font-size: 12px;
  height: 24px;
  cursor: pointer;
  transition: ${transitions.fast};
  
  &:hover {
    background: rgba(80, 80, 80, 0.5);
  }
  
  &:focus {
    outline: none;
    border-color: ${colors.mint};
  }
  
  option {
    background: rgb(37, 37, 38);
  }
`;

const OutputPanel = styled.div`
  height: ${props => props.$isExpanded ? '200px' : '36px'};
  background: rgb(30, 30, 30);
  border-top: 1px solid rgba(60, 60, 60, 0.6);
  transition: height 0.3s ease;
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

const OutputHeader = styled.div`
  background: rgb(37, 37, 38);
  padding: 0 8px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: rgba(255, 255, 255, 0.8);
  font-size: 13px;
  user-select: none;
  cursor: pointer;
`;

const OutputContainer = styled.div`
  flex: 1;
  color: rgba(255, 255, 255, 0.9);
  padding: 8px 12px;
  overflow-y: auto;
  font-family: 'Fira Code', 'Consolas', monospace;
  font-size: 13px;
  line-height: 1.5;
  white-space: pre-wrap;
  
  /* Scrollbar styling */
  &::-webkit-scrollbar {
    width: 10px;
  }
  
  &::-webkit-scrollbar-track {
    background: rgba(30, 30, 30, 0.3);
  }
  
  &::-webkit-scrollbar-thumb {
    background: rgba(100, 100, 100, 0.5);
    
    &:hover {
      background: rgba(120, 120, 120, 0.7);
    }
  }

  /* Style for output text */
  .output-text {
    color: ${colors.mint};
  }
  
  .error-text {
    color: ${colors.error};
  }
`;

const StatusBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 8px;
  height: 22px;
  background: rgb(0, 122, 204);
  color: rgba(255, 255, 255, 0.9);
  font-size: 12px;
`;

const StatusItem = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 8px;
`;

// Modal styles
const ModalOverlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  padding: 20px;
`;

const ModalContainer = styled(motion.div)`
  background: rgb(37, 37, 38);
  border-radius: 4px;
  border: 1px solid rgba(60, 60, 60, 0.6);
  width: 100%;
  max-width: 500px;
  overflow: hidden;
  box-shadow: ${shadows.large};
  color: rgba(255, 255, 255, 0.9);
`;

const ModalHeader = styled.div`
  padding: 12px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(60, 60, 60, 0.6);
  background: rgb(45, 45, 45);
`;

const ModalTitle = styled.h3`
  margin: 0;
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
  
  svg {
    color: ${colors.mint};
  }
`;

const ModalContent = styled.div`
  padding: 16px;
  max-height: 70vh;
  overflow-y: auto;
  
  /* Scrollbar styling */
  &::-webkit-scrollbar {
    width: 10px;
  }
  
  &::-webkit-scrollbar-track {
    background: rgba(30, 30, 30, 0.3);
  }
  
  &::-webkit-scrollbar-thumb {
    background: rgba(100, 100, 100, 0.5);
    
    &:hover {
      background: rgba(120, 120, 120, 0.7);
    }
  }
`;

const ShortcutsList = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
`;

const ShortcutGroup = styled.div`
  margin-bottom: 16px;
`;

const ShortcutGroupTitle = styled.h4`
  margin: 0 0 8px;
  color: ${colors.mint};
  font-size: 14px;
  font-weight: 500;
`;

const ShortcutItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid rgba(60, 60, 60, 0.6);
  
  &:last-child {
    border-bottom: none;
  }
`;

const ShortcutDescription = styled.div`
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
`;

const KeyCombo = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

const KeyCap = styled.span`
  background: rgba(60, 60, 60, 0.5);
  border: 1px solid rgba(80, 80, 80, 0.5);
  border-radius: 3px;
  padding: 2px 6px;
  font-size: 12px;
  font-family: 'Fira Code', monospace;
  color: rgba(255, 255, 255, 0.9);
`;

const RunButton = styled(IconButton)`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 3px 8px;
  background: rgba(0, 122, 204, 0.6);
  color: white;
  font-size: 12px;
  border-radius: 3px;
  
  &:hover {
    background: rgba(0, 122, 204, 0.8);
    color: white;
  }
`;

const PythonEditorBoard = ({ onMinimize }) => {
  const [editor, setEditor] = useState(null);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [currentTheme, setCurrentTheme] = useState('monokai');
  const [cursorPosition, setCursorPosition] = useState({ row: 1, column: 1 });
  const [isSaved, setIsSaved] = useState(true);
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);
  const [isOutputExpanded, setIsOutputExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState('main.py');
  const nodeRef = useRef(null);

  useEffect(() => {
    const newEditor = new PythonEditor();
    setEditor(newEditor);
    
    // Set up cursor position tracking
    if (newEditor && newEditor.editor) {
      newEditor.editor.selection.on('changeCursor', () => {
        const position = newEditor.editor.getCursorPosition();
        setCursorPosition({
          row: position.row + 1,
          column: position.column + 1
        });
      });
      
      newEditor.editor.on('change', () => {
        setIsSaved(false);
      });
    }
    
    // Listen for save events from the editor
    const handleSave = () => {
      saveCode();
    };
    
    document.addEventListener('editor:save', handleSave);
    
    return () => {
      document.removeEventListener('editor:save', handleSave);
    };
  }, []);
  
  const toggleFullScreen = () => {
    setIsFullScreen(!isFullScreen);
  };
  
  const handleThemeChange = (e) => {
    const theme = e.target.value;
    setCurrentTheme(theme);
    if (editor && editor.editor) {
      editor.setTheme(theme);
    }
  };
  
  const clearOutput = () => {
    const outputElement = document.getElementById('output');
    if (outputElement) outputElement.innerHTML = '';
  };
  
  const copyCode = () => {
    if (editor) {
      const code = editor.getValue();
      navigator.clipboard.writeText(code);
      // Provide visual feedback
      const outputElement = document.getElementById('output');
      if (outputElement) {
        const timestamp = new Date().toLocaleTimeString();
        outputElement.innerHTML += `<div class="output-text">[${timestamp}] Code copied to clipboard</div>`;
      }
    }
  };
  
  const saveCode = () => {
    // In a real app, this would save to a file or database
    setIsSaved(true);
    // Provide visual feedback
    const outputElement = document.getElementById('output');
    if (outputElement) {
      const timestamp = new Date().toLocaleTimeString();
      outputElement.innerHTML += `<div class="output-text">[${timestamp}] Code saved</div>`;
    }
  };
  
  const formatCode = () => {
    if (editor) {
      editor.formatCode();
      // Provide visual feedback
      const outputElement = document.getElementById('output');
      if (outputElement) {
        const timestamp = new Date().toLocaleTimeString();
        outputElement.innerHTML += `<div class="output-text">[${timestamp}] Code formatted</div>`;
      }
    }
  };
  
  const toggleOutputPanel = () => {
    setIsOutputExpanded(!isOutputExpanded);
  };
  
  const runCode = () => {
    if (editor) {
      editor.runCode();
      setIsOutputExpanded(true);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <Draggable 
        handle=".handle" 
        nodeRef={nodeRef}
        disabled={isFullScreen}
        bounds="parent"
      >
        <BoardWindow 
          ref={nodeRef} 
          $isFullScreen={isFullScreen}
          className="handle"
        >
          <EditorLayout>
            <MainSection>
              <Sidebar>
                <SidebarIcon title="Explorer">
                  <Code size={24} />
                </SidebarIcon>
                <SidebarIcon title="Search" className="active">
                  <Gear size={24} />
                </SidebarIcon>
              </Sidebar>
              
              <EditorSection>
                <TabsBar>
                  <Tab $isActive={activeTab === 'main.py'} onClick={() => setActiveTab('main.py')}>
                    main.py
                  </Tab>
                  <Tab $isActive={activeTab === 'utils.py'} onClick={() => setActiveTab('utils.py')}>
                    utils.py
                  </Tab>
                </TabsBar>
                
                <EditorToolbar>
                  <ToolbarGroup>
                    <RunButton onClick={runCode}>
                      <Play size={14} weight="fill" />
                      Run
                    </RunButton>
                  </ToolbarGroup>
                  <ToolbarGroup>
                    <ThemeSelector value={currentTheme} onChange={handleThemeChange}>
                      <option value="monokai">Monokai</option>
                      <option value="dracula">Dracula</option>
                      <option value="github_dark">GitHub Dark</option>
                      <option value="tomorrow_night_bright">Tomorrow Night</option>
                      <option value="solarized_dark">Solarized Dark</option>
                    </ThemeSelector>
                    <IconButton onClick={copyCode} title="Copy code">
                      <Copy size={14} />
                    </IconButton>
                    <IconButton 
                      onClick={saveCode} 
                      title="Save code"
                      color={isSaved ? 'rgba(110, 237, 200, 0.8)' : 'rgba(255, 255, 255, 0.6)'}
                    >
                      <FloppyDisk size={14} />
                    </IconButton>
                    <IconButton 
                      onClick={formatCode} 
                      title="Format code"
                    >
                      <Gear size={14} />
                    </IconButton>
                    <IconButton 
                      onClick={() => setShowShortcutsModal(true)} 
                      title="Keyboard shortcuts"
                    >
                      <Keyboard size={14} />
                    </IconButton>
                  </ToolbarGroup>
                </EditorToolbar>
                
                <EditorContainer>
                  <div id="editor"></div>
                </EditorContainer>
                
                <OutputPanel $isExpanded={isOutputExpanded}>
                  <OutputHeader onClick={toggleOutputPanel}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <CaretRight 
                        size={14} 
                        style={{ 
                          transform: isOutputExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s ease'
                        }} 
                      />
                      Output
                    </div>
                    <IconButton onClick={(e) => { e.stopPropagation(); clearOutput(); }} title="Clear output">
                      <Trash size={14} />
                    </IconButton>
                  </OutputHeader>
                  <OutputContainer id="output" />
                </OutputPanel>
              </EditorSection>
            </MainSection>
          </EditorLayout>
        </BoardWindow>
      </Draggable>
      
      <AnimatePresence>
        {showShortcutsModal && (
          <ModalOverlay
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowShortcutsModal(false)}
          >
            <ModalContainer
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
            >
              <ModalHeader>
                <ModalTitle>
                  <Keyboard size={18} weight="duotone" />
                  Keyboard Shortcuts
                </ModalTitle>
                <IconButton 
                  onClick={() => setShowShortcutsModal(false)} 
                >
                  <X size={18} />
                </IconButton>
              </ModalHeader>
              <ModalContent>
                <ShortcutsList>
                  <ShortcutGroup>
                    <ShortcutGroupTitle>Editor</ShortcutGroupTitle>
                    <ShortcutItem>
                      <ShortcutDescription>Run code</ShortcutDescription>
                      <KeyCombo>
                        <KeyCap>Ctrl</KeyCap>
                        <span>+</span>
                        <KeyCap>Enter</KeyCap>
                      </KeyCombo>
                    </ShortcutItem>
                    <ShortcutItem>
                      <ShortcutDescription>Save code</ShortcutDescription>
                      <KeyCombo>
                        <KeyCap>Ctrl</KeyCap>
                        <span>+</span>
                        <KeyCap>S</KeyCap>
                      </KeyCombo>
                    </ShortcutItem>
                    <ShortcutItem>
                      <ShortcutDescription>Find</ShortcutDescription>
                      <KeyCombo>
                        <KeyCap>Ctrl</KeyCap>
                        <span>+</span>
                        <KeyCap>F</KeyCap>
                      </KeyCombo>
                    </ShortcutItem>
                    <ShortcutItem>
                      <ShortcutDescription>Replace</ShortcutDescription>
                      <KeyCombo>
                        <KeyCap>Ctrl</KeyCap>
                        <span>+</span>
                        <KeyCap>H</KeyCap>
                      </KeyCombo>
                    </ShortcutItem>
                  </ShortcutGroup>
                  
                  <ShortcutGroup>
                    <ShortcutGroupTitle>Selection</ShortcutGroupTitle>
                    <ShortcutItem>
                      <ShortcutDescription>Select all</ShortcutDescription>
                      <KeyCombo>
                        <KeyCap>Ctrl</KeyCap>
                        <span>+</span>
                        <KeyCap>A</KeyCap>
                      </KeyCombo>
                    </ShortcutItem>
                    <ShortcutItem>
                      <ShortcutDescription>Select line</ShortcutDescription>
                      <KeyCombo>
                        <KeyCap>Triple-click</KeyCap>
                      </KeyCombo>
                    </ShortcutItem>
                    <ShortcutItem>
                      <ShortcutDescription>Select word</ShortcutDescription>
                      <KeyCombo>
                        <KeyCap>Double-click</KeyCap>
                      </KeyCombo>
                    </ShortcutItem>
                  </ShortcutGroup>
                  
                  <ShortcutGroup>
                    <ShortcutGroupTitle>Navigation</ShortcutGroupTitle>
                    <ShortcutItem>
                      <ShortcutDescription>Go to line</ShortcutDescription>
                      <KeyCombo>
                        <KeyCap>Ctrl</KeyCap>
                        <span>+</span>
                        <KeyCap>G</KeyCap>
                      </KeyCombo>
                    </ShortcutItem>
                    <ShortcutItem>
                      <ShortcutDescription>Go to start</ShortcutDescription>
                      <KeyCombo>
                        <KeyCap>Ctrl</KeyCap>
                        <span>+</span>
                        <KeyCap>Home</KeyCap>
                      </KeyCombo>
                    </ShortcutItem>
                    <ShortcutItem>
                      <ShortcutDescription>Go to end</ShortcutDescription>
                      <KeyCombo>
                        <KeyCap>Ctrl</KeyCap>
                        <span>+</span>
                        <KeyCap>End</KeyCap>
                      </KeyCombo>
                    </ShortcutItem>
                  </ShortcutGroup>
                </ShortcutsList>
              </ModalContent>
            </ModalContainer>
          </ModalOverlay>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default PythonEditorBoard;
