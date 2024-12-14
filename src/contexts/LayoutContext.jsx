import React, { createContext, useContext, useState } from 'react';

const LayoutContext = createContext();

export const LayoutProvider = ({ children }) => {
  const [activeWindows, setActiveWindows] = useState([]);
  const [sizes, setSizes] = useState({
    horizontal: [50, 50],
    vertical: [50, 50]
  });
  
  // Keep track of window positions
  const [windowOrder, setWindowOrder] = useState({
    left: null,
    rightTop: null,
    rightBottom: null
  });

  const addWindow = (windowId) => {
    setActiveWindows(prev => {
      const newWindows = [...prev];
      if (!newWindows.includes(windowId)) {
        newWindows.push(windowId);
      }
      return newWindows;
    });

    // Update window positions based on count
    setWindowOrder(prev => {
      if (!prev.left) {
        return { ...prev, left: windowId };
      } else if (!prev.rightTop) {
        return { ...prev, rightTop: windowId };
      } else if (!prev.rightBottom) {
        return { ...prev, rightBottom: windowId };
      }
      return prev;
    });
  };

  const removeWindow = (windowId) => {
    setActiveWindows(prev => prev.filter(id => id !== windowId));
    
    // Update window positions when removing
    setWindowOrder(prev => {
      const newOrder = { ...prev };
      if (prev.left === windowId) {
        newOrder.left = prev.rightTop;
        newOrder.rightTop = prev.rightBottom;
        newOrder.rightBottom = null;
      } else if (prev.rightTop === windowId) {
        newOrder.rightTop = prev.rightBottom;
        newOrder.rightBottom = null;
      } else if (prev.rightBottom === windowId) {
        newOrder.rightBottom = null;
      }
      return newOrder;
    });
  };

  const updateSizes = (direction, newSizes) => {
    setSizes(prev => ({
      ...prev,
      [direction]: newSizes
    }));
  };

  return (
    <LayoutContext.Provider value={{
      activeWindows,
      sizes,
      windowOrder,
      addWindow,
      removeWindow,
      updateSizes
    }}>
      {children}
    </LayoutContext.Provider>
  );
};

export const useLayout = () => useContext(LayoutContext); 