import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Copy, Palette, TextBolder, TextItalic, TextUnderline, TextAlignLeft, TextAlignCenter, TextAlignRight, TextT } from "@phosphor-icons/react";
import './NoteToolbar.css';

const noteColors = [
  '#ffd700', // yellow
  '#ff9f43', // orange
  '#ff6b6b', // red
  '#4ecdc4', // teal
  '#45aaf2', // blue
  '#a8e6cf', // mint
  '#dfe6e9', // gray
  '#ffeaa7', // light yellow
];

const NoteToolbar = ({ 
  onTextFormat, 
  onDuplicate, 
  onDelete, 
  onColorChange,
  handleToolbarClick,
  currentColor,
  id,
  scale = 1 
}) => {
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [toolbarWidth, setToolbarWidth] = useState(0);
  const toolbarRef = useRef(null);

  useEffect(() => {
    if (toolbarRef.current) {
      setToolbarWidth(toolbarRef.current.offsetWidth);
    }
  }, []);

  const handleColorClick = (color) => {
    onColorChange(color);
    setShowColorPicker(false);
  };

  return (
    <motion.div 
      className="edit-toolbar"
      onClick={handleToolbarClick}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      style={{ 
        '--toolbar-scale': scale
      }}
    >
      <div style={{ display: 'flex', gap: '4px' }}>
        <button className="toolbar-button" onClick={() => onTextFormat('bold')}>
          <TextBolder size={16} weight="bold" />
        </button>
        <button className="toolbar-button" onClick={() => onTextFormat('italic')}>
          <TextItalic size={16} weight="bold" />
        </button>
        <button className="toolbar-button" onClick={() => onTextFormat('underline')}>
          <TextUnderline size={16} weight="bold" />
        </button>
      </div>

      <div className="toolbar-divider" />

      <div style={{ display: 'flex', gap: '4px' }}>
        <button className="toolbar-button" onClick={() => onTextFormat('align', 'left')}>
          <TextAlignLeft size={16} weight="bold" />
        </button>
        <button className="toolbar-button" onClick={() => onTextFormat('align', 'center')}>
          <TextAlignCenter size={16} weight="bold" />
        </button>
        <button className="toolbar-button" onClick={() => onTextFormat('align', 'right')}>
          <TextAlignRight size={16} weight="bold" />
        </button>
      </div>

      <div className="toolbar-divider" />

      <div style={{ display: 'flex', gap: '4px' }}>
        <button className="toolbar-button" onClick={() => onTextFormat('size', '12px')}>
          <TextT size={14} weight="bold" />
        </button>
        <button className="toolbar-button" onClick={() => onTextFormat('size', '16px')}>
          <TextT size={16} weight="bold" />
        </button>
        <button className="toolbar-button" onClick={() => onTextFormat('size', '20px')}>
          <TextT size={20} weight="bold" />
        </button>
      </div>

      <div className="toolbar-divider" />

      <div style={{ display: 'flex', gap: '4px', position: 'relative' }}>
        <button className="toolbar-button" onClick={() => onDuplicate(id)}>
          <Copy size={16} weight="bold" />
        </button>
        <button className="toolbar-button" onClick={() => setShowColorPicker(!showColorPicker)}>
          <Palette size={16} weight="bold" />
        </button>
        <button className="toolbar-button" onClick={() => onDelete(id)}>
          <X size={16} weight="bold" />
        </button>

        {showColorPicker && (
          <div className="color-picker">
            {noteColors.map((color) => (
              <button
                key={color}
                className={`color-button ${currentColor === color ? 'selected' : ''}`}
                style={{ background: color }}
                onClick={() => handleColorClick(color)}
              />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default NoteToolbar; 