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
};

const WindowManager = ({ children }) => {
  const { activeWindows, removeWindow } = useLayout();
  const [currentNode, setCurrentNode] = useState(null);

  const renderTile = useCallback((id, path) => {
    const child = React.Children.toArray(children).find(
      child => child && child.props.windowId === id
    );
    
    if (!child) return null;

    return (
      <MosaicWindow
        path={path}
        createNode={() => id}
        title={ELEMENT_MAP[id].title}
        draggable={true}
        toolbarControls={<WindowControls id={id} removeWindow={removeWindow} />}
      >
        {ELEMENT_MAP[id].component({ children: child })}
      </MosaicWindow>
    );
  }, [children, removeWindow]);

  useEffect(() => {
    setCurrentNode(createNodeLayout(activeWindows));
  }, [activeWindows]);

  if (!currentNode) return null;

  return (
    <Container>
      <Mosaic
        renderTile={renderTile}
        value={currentNode}
        onChange={setCurrentNode}
        className="mosaic-blueprint-theme"
        resize={{ minimumPaneSizePercentage: 10, touchHandleWidth: 20 }}
      />
    </Container>
  );
};

export default WindowManager; 