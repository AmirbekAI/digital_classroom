import styled from 'styled-components';
import { motion } from 'framer-motion';
import { useState, useRef } from 'react';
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

const DockContainer = styled.div`
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(12px);
  border-radius: 16px;
  padding: 8px;
  display: flex;
  gap: 10px;
  box-shadow: 0 4px 15px rgba(43, 72, 111, 0.1);
  z-index: 9000;
`;

const DockIcon = styled(motion.div)`
  width: 50px;
  height: 50px;
  border-radius: 12px;
  background: ${props => props.isActive ? colors.mint : colors.navy};
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${colors.white};
  font-size: 24px;
  
  &:hover {
    background: ${colors.mint};
  }
`;

const Dot = styled.div`
  position: absolute;
  bottom: -5px;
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
    width: 24px;
    height: 24px;
  }
`;

const IconWrapper = styled(motion.div)`
  position: relative;
`;

const Dock = ({ activeWindows, toggleWindow, setIconPosition }) => {
  const [hoveredIcon, setHoveredIcon] = useState(null);
  const iconRefs = useRef({});

  const icons = [
    { 
      id: 'quadBoard', 
      icon: <NotePencil weight="duotone" />, 
      label: 'QuadBoard'
    },
    { 
      id: 'window2', 
      icon: <ChartLine weight="duotone" />, 
      label: 'Analytics'
    },
    { 
      id: 'window3', 
      icon: <Calendar weight="duotone" />, 
      label: 'Calendar'
    },
    { 
      id: 'pythonEditor', 
      icon: <Calculator weight="duotone" />, 
      label: 'Python Editor'
    },
    { 
      id: 'audioVisualizer', 
      icon: <SpeakerHigh weight="duotone" />, 
      label: 'Audio Visualizer'
    },
    { 
      id: 'window5', 
      icon: <ChatCircleDots weight="duotone" />, 
      label: 'Chat'
    },
    { 
      id: 'window6', 
      icon: <Clock weight="duotone" />, 
      label: 'Timer'
    },
    { 
      id: 'window7', 
      icon: <Notebook weight="duotone" />, 
      label: 'Notes'
    },
    { 
      id: 'window8', 
      icon: <Gear weight="duotone" />, 
      label: 'Settings'
    }
  ];

  const handleIconClick = (iconId) => {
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

  return (
    <DockContainer
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
    >
      {icons.map((icon) => (
        <IconWrapper 
          key={icon.id}
          initial={false}
          whileHover={{ scale: 1.2 }}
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
        </IconWrapper>
      ))}
    </DockContainer>
  );
};

export default Dock; 