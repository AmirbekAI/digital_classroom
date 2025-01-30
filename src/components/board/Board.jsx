import styled from 'styled-components';
import Note from './Note.jsx';
import 'react-resizable/css/styles.css';
import { useState } from 'react';
import { ArrowsInSimple, ArrowsOutSimple } from "@phosphor-icons/react";

// Define colors as CSS variables
const colors = {
  mint: 'rgb(110, 237, 200)',    // Light mint color
  navy: 'rgb(43, 72, 111)',      // Dark navy color
  white: 'rgb(255, 255, 255)'    // White
};

const BoardWindow = styled.div`
  background: ${colors.white};
  border-radius: 0;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  position: relative;
  touch-action: none;
  border: 1px solid rgba(43, 72, 111, 0.1);
  overflow: hidden;
`;

const BoardContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px;
  gap: 16px;
  overflow-y: auto;
  height: 100%;
  background: ${colors.white};

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: ${colors.mint};
    border-radius: 3px;
    opacity: 0.5;
    
    &:hover {
      opacity: 0.8;
    }
  }
`;

const Board = ({ notes }) => {
  console.log("Board received notes:", notes);

  return (
    <BoardWindow>
      <BoardContainer>
        {Array.isArray(notes) && notes.map((note, index) => (
          <Note
            key={index}
            content={note.content}
            position={note.position}
            color={note.color}
          />
        ))}
      </BoardContainer>
    </BoardWindow>
  );
};

export default Board; 