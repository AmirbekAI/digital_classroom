import React, { createContext, useContext, useState } from 'react';

const LayoutContext = createContext();

export const LayoutProvider = ({ children }) => {
  const [activeWindows, setActiveWindows] = useState([]);
  const [sizes, setSizes] = useState({
    horizontal: [50, 50],
    vertical: [33, 33, 34]  // Updated for three vertical sections
  });
  
  const [windowOrder, setWindowOrder] = useState({
    left: null,
    rightTop: null,
    rightMiddle: null,  // New middle position
    rightBottom: null
  });

  const addWindow = (windowId) => {
    console.log('Adding window:', windowId);
    console.log('Current activeWindows:', activeWindows);
    
    setActiveWindows(prev => {
      const newWindows = [...prev];
      if (!newWindows.includes(windowId)) {
        newWindows.push(windowId);
        console.log('New activeWindows array:', newWindows);
      }
      return newWindows;
    });

    setWindowOrder(prev => {
      let newOrder = { ...prev };
      if (!prev.left) {
        newOrder = { ...prev, left: windowId };
      } else if (!prev.rightTop) {
        newOrder = { ...prev, rightTop: windowId };
      } else if (!prev.rightMiddle) {
        newOrder = { ...prev, rightMiddle: windowId };
      } else if (!prev.rightBottom) {
        newOrder = { ...prev, rightBottom: windowId };
      }
      console.log('New window order:', newOrder);
      return newOrder;
    });
  };

  const removeWindow = (windowId) => {
    console.log('Removing window:', windowId);
    console.log('Current activeWindows:', activeWindows);
    
    setActiveWindows(prev => {
      const newWindows = prev.filter(id => id !== windowId);
      console.log('New activeWindows array:', newWindows);
      return newWindows;
    });
    
    setWindowOrder(prev => {
      const newOrder = { ...prev };
      if (prev.left === windowId) {
        newOrder.left = prev.rightTop;
        newOrder.rightTop = prev.rightMiddle;
        newOrder.rightMiddle = prev.rightBottom;
        newOrder.rightBottom = null;
      } else if (prev.rightTop === windowId) {
        newOrder.rightTop = prev.rightMiddle;
        newOrder.rightMiddle = prev.rightBottom;
        newOrder.rightBottom = null;
      } else if (prev.rightMiddle === windowId) {
        newOrder.rightMiddle = prev.rightBottom;
        newOrder.rightBottom = null;
      } else if (prev.rightBottom === windowId) {
        newOrder.rightBottom = null;
      }
      console.log('New window order:', newOrder);
      return newOrder;
    });
  };

  const updateSizes = (direction, newSizes) => {
    setSizes(prev => ({
      ...prev,
      [direction]: newSizes
    }));
  };

  React.useEffect(() => {
    console.log('LayoutContext - State Update:', {
      activeWindows,
      windowOrder,
      sizes
    });
  }, [activeWindows, windowOrder, sizes]);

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

export const useLayout = () => {
  const context = useContext(LayoutContext);
  if (!context) {
    throw new Error('useLayout must be used within a LayoutProvider');
  }
  return context;
}; 