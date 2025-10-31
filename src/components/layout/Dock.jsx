import styled from 'styled-components';
import { motion, AnimatePresence, useDragControls } from 'framer-motion';
import { useState, useRef, useEffect } from 'react';
import { 
  NotePencil, 
  ChartLine, 
  Calendar, 
  Gear,
  Calculator,
  ChatCircleDots,
  Clock,
  Notebook,
  SpeakerHigh
} from "@phosphor-icons/react";

const colors = {
  mint: 'rgb(110, 237, 200)',
  navy: 'rgb(43, 72, 111)',
  white: 'rgb(255, 255, 255)'
};

const DockContainer = styled(motion.div)`
  position: fixed;
  bottom: 10px;
  left: ${props => props.xPosition}px;
  transform: translateX(-50%);
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  border-radius: 16px;
  padding: 6px;
  display: flex;
  flex-direction: row;
  gap: 6px;
  box-shadow: 0 4px 20px rgba(43, 72, 111, 0.15);
  z-index: 9000;
  border: 1px solid rgba(110, 237, 200, 0.3);
  cursor: grab;
  &:active {
    cursor: grabbing;
  }
`;

const DockTriggerArea = styled.div`
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 15px;
  z-index: 8999;
  pointer-events: none;
`;

const DragConstraintContainer = styled.div`
  position: fixed;
  bottom: 10px;
  left: 0;
  width: 100%;
  height: 1px;
  pointer-events: none;
`;

const DockIcon = styled(motion.div)`
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: ${props => props.isActive ? colors.mint : colors.navy};
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${colors.white};
  font-size: 20px;
  position: relative;
  
  &:hover {
    background: ${props => props.isActive ? colors.mint : 'rgba(43, 72, 111, 0.8)'};
  }
`;

const Dot = styled(motion.div)`
  position: absolute;
  bottom: -4px;
  left: 50%;
  transform: translateX(-50%);
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: ${colors.mint};
`;

const IconContainer = styled.div`
  color: ${colors.white};
  display: flex;
  align-items: center;
  justify-content: center;
  
  svg {
    width: 20px;
    height: 20px;
  }
`;

const IconWrapper = styled(motion.div)`
  position: relative;
`;

const Tooltip = styled(motion.div)`
  position: absolute;
  bottom: 55px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(255, 255, 255, 0.95);
  color: ${colors.navy};
  padding: 5px 8px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 500;
  white-space: nowrap;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  pointer-events: none;
  z-index: 9001;
`;

const DockSeparator = styled.div`
  width: 1px;
  height: 25px;
  background: rgba(43, 72, 111, 0.2);
  margin: 0 2px;
  align-self: center;
`;

const DragHandle = styled(motion.div)`
  position: absolute;
  top: -8px;
  left: 50%;
  transform: translateX(-50%);
  width: 40px;
  height: 4px;
  background: rgba(110, 237, 200, 0.6);
  border-radius: 2px;
  cursor: grab;
  &:hover {
    background: rgba(110, 237, 200, 0.9);
  }
  &:active {
    cursor: grabbing;
  }
`;

const Dock = ({ activeWindows, toggleWindow, setIconPosition }) => {
  const [hoveredIcon, setHoveredIcon] = useState(null);
  const iconRefs = useRef({});
  const dockRef = useRef(null);
  const constraintsRef = useRef(null);
  const dragControls = useDragControls();
  const [isDockVisible, setIsDockVisible] = useState(false);
  const [xPosition, setXPosition] = useState(() => {
    // Try to load saved position from localStorage, default to center if not found
    const savedPosition = localStorage.getItem('dockXPosition');
    return savedPosition ? parseInt(savedPosition, 10) : window.innerWidth / 2;
  });
  const dragStartX = useRef(0);
  const positionOnDragStart = useRef(0);
  const isOverDockRef = useRef(false);

  // Save position to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('dockXPosition', xPosition.toString());
  }, [xPosition]);

  // Track mouse position to show/hide dock
  useEffect(() => {
    const handleMouseMove = (e) => {
      const { clientY } = e;
      const windowHeight = window.innerHeight;
      
      // Show dock instantly when cursor is at bottom edge
      if (clientY >= windowHeight - 15) {
        setIsDockVisible(true);
      } 
      // Hide dock immediately when cursor moves away from dock and bottom edge
      else if (!isOverDockRef.current && clientY < windowHeight - 100) {
        setIsDockVisible(false);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  // Handle window resize to keep dock in bounds
  useEffect(() => {
    const handleResize = () => {
      const dockWidth = dockRef.current?.offsetWidth || 0;
      const halfDockWidth = dockWidth / 2;
      const maxX = window.innerWidth - halfDockWidth;
      const minX = halfDockWidth;
      
      setXPosition(prev => {
        if (prev > maxX) return maxX;
        if (prev < minX) return minX;
        return prev;
      });
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleDragStart = (event, info) => {
    dragStartX.current = info.point.x;
    positionOnDragStart.current = xPosition;
  };

  const handleDrag = (event, info) => {
    const dockWidth = dockRef.current?.offsetWidth || 0;
    const halfDockWidth = dockWidth / 2;
    
    // Calculate bounds to keep the dock fully visible
    const maxX = window.innerWidth - halfDockWidth;
    const minX = halfDockWidth;
    
    // Calculate the delta from the drag start position
    const deltaX = info.point.x - dragStartX.current;
    
    // Apply the delta to the original position (1:1 movement)
    let newX = positionOnDragStart.current + deltaX;
    
    // Apply constraints
    if (newX > maxX) newX = maxX;
    if (newX < minX) newX = minX;
    
    setXPosition(newX);
  };

  const icons = [
    { 
      id: 'quadBoard', 
      icon: <NotePencil weight="duotone" />, 
      label: 'QuadBoard',
      category: 'main'
    },
    { 
      id: 'pythonEditor', 
      icon: <Calculator weight="duotone" />, 
      label: 'Python Editor',
      category: 'main'
    },
    { 
      id: 'audioVisualizer', 
      icon: <SpeakerHigh weight="duotone" />, 
      label: 'Audio Visualizer',
      category: 'main'
    },
    { 
      id: 'window7', 
      icon: <Notebook weight="duotone" />, 
      label: 'Notes',
      category: 'main'
    },
    { 
      id: 'separator1',
      isSeparator: true
    },
    { 
      id: 'window2', 
      icon: <ChartLine weight="duotone" />, 
      label: 'Analytics',
      category: 'extra'
    },
    { 
      id: 'window3', 
      icon: <Calendar weight="duotone" />, 
      label: 'Calendar',
      category: 'extra'
    },
    { 
      id: 'window5', 
      icon: <ChatCircleDots weight="duotone" />, 
      label: 'Chat',
      category: 'extra'
    },
    { 
      id: 'window6', 
      icon: <Clock weight="duotone" />, 
      label: 'Timer',
      category: 'extra'
    },
    { 
      id: 'separator2',
      isSeparator: true
    },
    { 
      id: 'window8', 
      icon: <Gear weight="duotone" />, 
      label: 'Settings',
      category: 'system'
    }
  ];

  const handleIconClick = (iconId) => {
    if (iconId.includes('separator')) return;
    
    console.log('Icon clicked:', iconId);
    const iconRect = iconRefs.current[iconId]?.getBoundingClientRect();
    if (iconRect) {
      setIconPosition({
        x: iconRect.left,
        y: iconRect.top
      });
    }
    console.log('Before toggleWindow, activeWindows:', activeWindows);
    toggleWindow(iconId);
  };

  const startDrag = (event) => {
    dragControls.start(event);
  };

  return (
    <>
      <DockTriggerArea />
      <DragConstraintContainer ref={constraintsRef} />
      <AnimatePresence>
        {isDockVisible && (
          <DockContainer
            ref={dockRef}
            xPosition={xPosition}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 500, damping: 25 }}
            drag="x"
            dragControls={dragControls}
            dragMomentum={false}
            dragElastic={0}
            onDragStart={handleDragStart}
            onDrag={handleDrag}
            dragConstraints={constraintsRef}
            onMouseEnter={() => {
              isOverDockRef.current = true;
            }}
            onMouseLeave={() => {
              isOverDockRef.current = false;
              // Check if mouse is far from bottom edge
              const { clientY } = window.event || {};
              if (clientY && clientY < window.innerHeight - 100) {
                setIsDockVisible(false);
              }
            }}
          >
            <DragHandle 
              onPointerDown={startDrag}
            />
            {icons.map((icon) => (
              icon.isSeparator ? (
                <DockSeparator key={icon.id} />
              ) : (
                <IconWrapper 
                  key={icon.id}
                  initial={false}
                  whileHover={{ scale: 1.15 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                >
                  <DockIcon
                    ref={el => iconRefs.current[icon.id] = el}
                    isActive={activeWindows.includes(icon.id)}
                    onClick={() => handleIconClick(icon.id)}
                    whileTap={{ scale: 0.95 }}
                    onHoverStart={() => setHoveredIcon(icon.id)}
                    onHoverEnd={() => setHoveredIcon(null)}
                  >
                    <IconContainer>
                      {icon.icon}
                    </IconContainer>
                  </DockIcon>
                  {activeWindows.includes(icon.id) && (
                    <Dot
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0 }}
                    />
                  )}
                  <AnimatePresence>
                    {hoveredIcon === icon.id && (
                      <Tooltip
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.2 }}
                      >
                        {icon.label}
                      </Tooltip>
                    )}
                  </AnimatePresence>
                </IconWrapper>
              )
            ))}
          </DockContainer>
        )}
      </AnimatePresence>
    </>
  );
};

export default Dock; 