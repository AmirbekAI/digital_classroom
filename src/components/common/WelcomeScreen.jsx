import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, NotePencil, Calculator, SpeakerHigh, Notebook } from '@phosphor-icons/react';
import { colors } from '../../styles/theme';

const Overlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  padding: 20px;
`;

const WelcomeContainer = styled(motion.div)`
  background: white;
  border-radius: 16px;
  width: 100%;
  max-width: 800px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  position: relative;
`;

const CloseButton = styled.button`
  position: absolute;
  top: 16px;
  right: 16px;
  background: none;
  border: none;
  cursor: pointer;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${colors.navy};
  transition: all 0.2s;
  
  &:hover {
    background: rgba(0, 0, 0, 0.05);
  }
`;

const Header = styled.div`
  padding: 32px;
  text-align: center;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
`;

const Title = styled.h1`
  color: ${colors.navy};
  margin: 0;
  font-size: 28px;
  font-weight: 700;
`;

const Subtitle = styled.p`
  color: rgba(43, 72, 111, 0.8);
  margin: 8px 0 0;
  font-size: 16px;
`;

const Content = styled.div`
  padding: 32px;
`;

const FeatureList = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
  margin-top: 24px;
`;

const Feature = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 16px;
`;

const FeatureIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: ${colors.mint};
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
`;

const FeatureContent = styled.div`
  flex: 1;
`;

const FeatureTitle = styled.h3`
  color: ${colors.navy};
  margin: 0 0 8px;
  font-size: 18px;
  font-weight: 600;
`;

const FeatureDescription = styled.p`
  color: rgba(43, 72, 111, 0.8);
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
`;

const Footer = styled.div`
  padding: 24px 32px;
  border-top: 1px solid rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: flex-end;
`;

const GetStartedButton = styled.button`
  background: ${colors.mint};
  color: ${colors.navy};
  border: none;
  border-radius: 8px;
  padding: 12px 20px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(110, 237, 200, 0.4);
  }
`;

const WelcomeScreen = ({ onClose }) => {
  const [isVisible, setIsVisible] = useState(true);
  
  const handleClose = () => {
    setIsVisible(false);
    localStorage.setItem('welcomeScreenSeen', 'true');
    setTimeout(onClose, 300); // Allow exit animation to complete
  };
  
  const features = [
    {
      icon: <NotePencil size={24} weight="fill" />,
      title: 'QuadBoard',
      description: 'View and organize your notes in a clean, intuitive interface. Perfect for keeping track of important information.'
    },
    {
      icon: <Calculator size={24} weight="fill" />,
      title: 'Python Editor',
      description: 'Write, test, and run Python code directly in the browser. Great for quick experiments and data analysis.'
    },
    {
      icon: <SpeakerHigh size={24} weight="fill" />,
      title: 'Audio Visualizer',
      description: 'Visualize audio input and output with a responsive interface. Control recording with easy-to-use buttons.'
    },
    {
      icon: <Notebook size={24} weight="fill" />,
      title: 'Notes',
      description: 'Create, connect, and organize your thoughts with our powerful note-taking system.'
    }
  ];
  
  return (
    <AnimatePresence>
      {isVisible && (
        <Overlay
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <WelcomeContainer
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          >
            <CloseButton onClick={handleClose}>
              <X size={20} />
            </CloseButton>
            
            <Header>
              <Title>Welcome to QuadBoard</Title>
              <Subtitle>Your all-in-one workspace for productivity and learning</Subtitle>
            </Header>
            
            <Content>
              <p>QuadBoard helps you organize your thoughts, code, and audio all in one place. Here's what you can do:</p>
              
              <FeatureList>
                {features.map((feature, index) => (
                  <Feature key={index}>
                    <FeatureIcon>{feature.icon}</FeatureIcon>
                    <FeatureContent>
                      <FeatureTitle>{feature.title}</FeatureTitle>
                      <FeatureDescription>{feature.description}</FeatureDescription>
                    </FeatureContent>
                  </Feature>
                ))}
              </FeatureList>
            </Content>
            
            <Footer>
              <GetStartedButton onClick={handleClose}>
                Get Started <ArrowRight size={18} weight="bold" />
              </GetStartedButton>
            </Footer>
          </WelcomeContainer>
        </Overlay>
      )}
    </AnimatePresence>
  );
};

export default WelcomeScreen; 