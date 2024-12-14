import React, { useRef, useEffect } from 'react';
import { Handle, Position, useStore } from 'reactflow';
import NoteToolbar from './NoteToolbar';
import { AnimatePresence } from 'framer-motion';
import './StickyNote.css';

const StickyNote = ({ data, isConnectable }) => {
  const [height, setHeight] = React.useState(100);
  const [isEditing, setIsEditing] = React.useState(false);
  const [textStyle, setTextStyle] = React.useState({
    isBold: false,
    isItalic: false,
    isUnderline: false,
    textAlign: 'left',
    fontSize: '14px'
  });
  
  const zoom = useStore((state) => state.transform[2]);
  
  const textareaRef = useRef(null);
  const hiddenDivRef = useRef(null);

  const handleChange = (e) => {
    // Calculate height based on content length and line breaks
    const lineBreaks = (e.target.value.match(/\n/g) || []).length;
    const fontSize = parseInt(textStyle.fontSize);
    const charactersPerLine = Math.floor(200 / fontSize * 2.8); // More precise char calculation
    const textLines = Math.ceil(e.target.value.length / charactersPerLine);
    const totalLines = Math.max(lineBreaks + 1, textLines);
    
    // More precise height calculation
    const lineHeight = fontSize * 1.4; // Tighter line height ratio
    const padding = 24; // Total padding (12px top + 12px bottom)
    const extraLine = lineHeight; // One extra line
    const contentHeight = padding + (totalLines * lineHeight) + extraLine;
    const newHeight = Math.max(100, contentHeight);
    
    setHeight(newHeight);
    data.onChange(e.target.value);
  };

  const handleToolbarClick = (e) => {
    e.stopPropagation();
  };

  const handleFocus = () => {
    setIsEditing(true);
  };

  const handleBlur = (e) => {
    if (!e.relatedTarget?.closest('.edit-toolbar')) {
      setIsEditing(false);
    }
  };

  const handleTextFormat = (type, value) => {
    switch(type) {
      case 'bold':
        setTextStyle(prev => ({ ...prev, isBold: !prev.isBold }));
        break;
      case 'italic':
        setTextStyle(prev => ({ ...prev, isItalic: !prev.isItalic }));
        break;
      case 'underline':
        setTextStyle(prev => ({ ...prev, isUnderline: !prev.isUnderline }));
        break;
      case 'align':
        setTextStyle(prev => ({ ...prev, textAlign: value }));
        break;
      case 'size':
        setTextStyle(prev => ({ ...prev, fontSize: value }));
        break;
    }
  };

  const handleDuplicate = (id) => {
    data.onDuplicate?.(id);
  };

  const handleDelete = (id) => {
    data.onDelete?.(id);
  };

  const handleColorChange = (color) => {
    data.onColorChange(data.id, color);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.edit-toolbar') && 
          !textareaRef.current?.contains(e.target)) {
        setIsEditing(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div 
      className="note-container"
      style={{ 
        '--note-color': data.color,
        height: `${height}px`,
        '--font-weight': textStyle.isBold ? 'bold' : 'normal',
        '--font-style': textStyle.isItalic ? 'italic' : 'normal',
        '--text-decoration': textStyle.isUnderline ? 'underline' : 'none',
        '--text-align': textStyle.textAlign,
        '--font-size': textStyle.fontSize
      }}
    >
      <AnimatePresence>
        {isEditing && (
          <div style={{ 
            position: 'absolute', 
            top: -10,
            left: '50%',
            transform: `translate(-50%, 0) scale(${1/zoom})`,
            transformOrigin: 'center',
            zIndex: 1000,
            width: 'max-content',
            display: 'flex',
            justifyContent: 'center'
          }}>
            <NoteToolbar
              onTextFormat={handleTextFormat}
              onDuplicate={handleDuplicate}
              onDelete={handleDelete}
              onColorChange={handleColorChange}
              handleToolbarClick={handleToolbarClick}
              currentColor={data.color}
              id={data.id}
            />
          </div>
        )}
      </AnimatePresence>

      <Handle
        type="target"
        position={Position.Top}
        isConnectable={isConnectable}
        className="note-handle"
        id="t"
      />
      
      <Handle
        type="target"
        position={Position.Left}
        isConnectable={isConnectable}
        className="note-handle"
        id="l"
      />
      <Handle
        type="source"
        position={Position.Left}
        isConnectable={isConnectable}
        className="note-handle"
        id="ls"
      />
      
      <textarea
        ref={textareaRef}
        className="note-content"
        value={data.content}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        style={{ height: `${height - 24}px` }}
        placeholder="Type your note here..."
      />
      
      <div ref={hiddenDivRef} className="hidden-div" />
      
      <Handle
        type="target"
        position={Position.Right}
        isConnectable={isConnectable}
        className="note-handle"
        id="r"
      />
      <Handle
        type="source"
        position={Position.Right}
        isConnectable={isConnectable}
        className="note-handle"
        id="rs"
      />
      
      <Handle
        type="source"
        position={Position.Bottom}
        isConnectable={isConnectable}
        className="note-handle"
        id="b"
      />
    </div>
  );
};

export default StickyNote;


 