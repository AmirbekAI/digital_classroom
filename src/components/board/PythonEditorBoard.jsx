import React, { useEffect, useState, useRef } from 'react';
import styled from 'styled-components';
import { PythonEditor } from '../../utils/editor-component';
import 'ace-builds';
import 'ace-builds/src-noconflict/mode-python';
import 'ace-builds/src-noconflict/theme-monokai';
import Draggable from 'react-draggable';
import { motion } from 'framer-motion';
import { ArrowsOutSimple, ArrowsInSimple } from "@phosphor-icons/react";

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
  border: ${props => props.$isFullScreen ? 'none' : '1px solid rgba(43, 72, 111, 0.1)'};
  box-shadow: 0 4px 12px ${colors.shadow};
  z-index: ${props => props.$isFullScreen ? '9999' : '1'};
  overflow-y: auto;
  
  /* Scrollbar styling */
  &::-webkit-scrollbar {
    width: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: ${colors.lightGray};
    border-radius: 4px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: ${colors.darkGray};
    border-radius: 4px;
    
    &:hover {
      background: rgba(43, 72, 111, 0.2);
    }
  }
`;

const BoardContent = styled.div`
  display: flex;
  flex-direction: column;
  background: ${colors.lightGray};
  padding: 16px;
  min-height: 800px;
`;

const EditorContainer = styled.div`
  height: 500px;
  position: relative;
  overflow: hidden;
  border-radius: 8px;
  background: rgb(39, 40, 34);
  box-shadow: inset 0 0 10px rgba(0, 0, 0, 0.1);
  margin-bottom: 16px;
  
  #editor {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
  }
`;

const OutputWrapper = styled.div`
  border-radius: 8px;
  background: rgb(39, 40, 34);
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  height: 200px;
  margin-top: 16px;
`;

const OutputHeader = styled.div`
  background: rgba(255, 255, 255, 0.1);
  padding: 8px 16px;
  color: ${colors.white};
  font-size: 14px;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  height: 40px;
`;

const OutputContainer = styled.div`
  height: calc(100% - 40px);
  color: ${colors.white};
  padding: 16px;
  overflow-y: scroll;
  overflow-x: hidden;
  font-family: 'Fira Code', 'Consolas', monospace;
  font-size: 14px;
  line-height: 1.5;
  white-space: pre-wrap;
  
  /* Scrollbar styling */
  &::-webkit-scrollbar {
    width: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 4px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.3);
    border-radius: 4px;
    
    &:hover {
      background: rgba(255, 255, 255, 0.4);
    }
  }

  /* Style for output text */
  .output-text {
    color: ${colors.mint};
  }
  
  .error-text {
    color: #ff6b6b;
  }
`;

const RunButton = styled.button`
  background: ${colors.mint};
  color: ${colors.navy};
  border: none;
  border-radius: 4px;
  padding: 10px 20px;
  margin: 16px 0;
  cursor: pointer;
  font-weight: bold;
  transition: all 0.2s;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

  &:hover {
    opacity: 0.9;
    transform: translateY(-1px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  }
`;

const FullScreenButton = styled.button`
  background: none;
  border: none;
  color: ${colors.navy};
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  opacity: 0.6;
  
  &:hover {
    color: ${colors.mint};
    opacity: 1;
    background: rgba(110, 237, 200, 0.1);
    transform: translateY(-1px);
  }
`;

const MinimizeButton = styled(FullScreenButton)`
  // Inherits styles from FullScreenButton
`;

const ClearButton = styled.button`
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.2s;
  
  &:hover {
    color: ${colors.white};
    background: rgba(255, 255, 255, 0.1);
  }
`;

const PythonEditorBoard = ({ onMinimize }) => {
  const [editor, setEditor] = useState(null);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const nodeRef = useRef(null);

  useEffect(() => {
    const newEditor = new PythonEditor();
    setEditor(newEditor);

    return () => {
      // Cleanup if needed
    };
  }, []);

  const toggleFullScreen = () => {
    setIsFullScreen(!isFullScreen);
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
        >
          <BoardContent>
            <EditorContainer>
              <div id="editor"></div>
            </EditorContainer>
            <RunButton onClick={() => editor?.runCode()}>Run Code</RunButton>
            <OutputWrapper>
              <OutputHeader>
                <span>Output</span>
                <ClearButton onClick={() => {
                  const outputElement = document.getElementById('output');
                  if (outputElement) outputElement.innerHTML = '';
                }}>
                  Clear
                </ClearButton>
              </OutputHeader>
              <OutputContainer id="output" />
            </OutputWrapper>
          </BoardContent>
        </BoardWindow>
      </Draggable>
    </motion.div>
  );
};

export default PythonEditorBoard;
