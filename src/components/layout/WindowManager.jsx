import React, { useEffect, useState, useCallback } from 'react';
import { Mosaic, MosaicWindow } from 'react-mosaic-component';

import { useLayout } from '../../contexts/LayoutContext';
import { Container } from './styles/WindowManagerStyles.js';
import { MinimizeButton, MaximizeButton } from './styles/ButtonStyles.js';
import { handleFullscreen } from '../../utils/fullscreenUtils';

// Import styles
import 'react-mosaic-component/react-mosaic-component.css';
import '@blueprintjs/core/lib/css/blueprint.css';
import '@blueprintjs/icons/lib/css/blueprint-icons.css';

const ELEMENT_MAP = {
  quadBoard: {
    title: 'QuadBoard',
    component: props => props.children
  },
  window7: {
    title: 'Notes',
    component: props => props.children
  },
  pythonEditor: {
    title: 'Python Editor',
    component: props => props.children
  },
  audioVisualizer: {
    title: 'Audio Visualizer',
    component: props => props.children
  }
};

const WindowControls = ({ id, removeWindow }) => {
  const controls = [];

  // Add minimize button for all windows
  controls.push(
    <MinimizeButton 
      key="minimize" 
      onClick={() => removeWindow(id)}
      title="Minimize"
    >
      —
    </MinimizeButton>
  );

  // Add maximize button only for NotesBoard
  if (id === 'window7') {
    controls.push(
      <MaximizeButton
        key="maximize"
        onClick={handleFullscreen}
        title="Toggle Fullscreen"
      >
        ⛶
      </MaximizeButton>
    );
  }

  return controls;
};

const createNodeLayout = (activeWindows) => {
  if (activeWindows.length === 0) return null;
  if (activeWindows.length === 1) return activeWindows[0];
  if (activeWindows.length === 2) {
    return {
      direction: 'row',
      first: activeWindows[0],
      second: activeWindows[1],
      splitPercentage: 50
    };
  }
  if (activeWindows.length === 3) {
    return {
      direction: 'row',
      first: activeWindows[0],
      second: {
        direction: 'column',
        first: activeWindows[1],
        second: activeWindows[2],
        splitPercentage: 50
      },
      splitPercentage: 50
    };
  }
  // Handle 4 windows - left panel and 3 stacked windows on the right
  return {
    direction: 'row',
    first: activeWindows[0],
    second: {
      direction: 'column',
      first: activeWindows[1],
      second: {
        direction: 'column',
        first: activeWindows[2],
        second: activeWindows[3],
        splitPercentage: 50
      },
      splitPercentage: 33
    },
    splitPercentage: 50
  };
};

const WindowManager = ({ children }) => {
  const { activeWindows, removeWindow, windowOrder } = useLayout();
  const [currentNode, setCurrentNode] = useState(null);

  const renderTile = useCallback((id, path) => {
    
    const child = React.Children.toArray(children).find(
      child => child && child.props.windowId === id
    );
    
    
    
    if (!child) {
      
      return null;
    }

    return (
      <MosaicWindow
        path={path}
        createNode={() => id}
        title={ELEMENT_MAP[id]?.title || 'Window'}
        draggable={true}
        toolbarControls={<WindowControls id={id} removeWindow={removeWindow} />}
      >
        {ELEMENT_MAP[id].component({ children: child })}
      </MosaicWindow>
    );
  }, [children, removeWindow]);

  useEffect(() => {
    console.log('WindowManager - ActiveWindows changed:', activeWindows);
    console.log('WindowManager - Window Order:', windowOrder);
    const newNode = createNodeLayout(activeWindows);
    console.log('WindowManager - New node layout:', newNode);
    setCurrentNode(newNode);
  }, [activeWindows, windowOrder]);

  // Add this to debug what's being rendered
  useEffect(() => {
    
  }, [currentNode]);

  if (!currentNode) {
    
    return null;
  }

  return (
    <Container>
      <Mosaic
        renderTile={renderTile}
        value={currentNode}
        onChange={(newNode) => {
          
          setCurrentNode(newNode);
        }}
        className="mosaic-blueprint-theme"
        resize={{ minimumPaneSizePercentage: 10, touchHandleWidth: 20 }}
      />
    </Container>
  );
};

export default WindowManager; 