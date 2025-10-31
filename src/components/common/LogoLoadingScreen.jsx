import React from 'react';
import styled, { keyframes } from 'styled-components';
import logoImage from '../../assets/quad.png';

const fadeIn = keyframes`
  0% {
    opacity: 0;
  }
  100% {
    opacity: 1;
  }
`;

const pulse = keyframes`
  0% {
    transform: scale(0.95);
    box-shadow: 0 0 0 0 rgba(110, 237, 200, 0.7);
  }
  70% {
    transform: scale(1);
    box-shadow: 0 0 0 15px rgba(110, 237, 200, 0);
  }
  100% {
    transform: scale(0.95);
    box-shadow: 0 0 0 0 rgba(110, 237, 200, 0);
  }
`;

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  width: 100vw;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%);
  position: fixed;
  top: 0;
  left: 0;
  z-index: 10000;
  animation: ${fadeIn} 0.5s ease-in-out;
`;

const LogoContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;

const Logo = styled.div`
  width: 120px;
  height: 120px;
  border-radius: 24px;
  background-image: url(${logoImage});
  background-size: contain;
  background-position: center;
  background-repeat: no-repeat;
  animation: ${pulse} 2s infinite;
  margin-bottom: 24px;
`;

const LoadingText = styled.p`
  color: rgb(43, 72, 111);
  font-size: 18px;
  font-weight: 500;
  margin-top: 16px;
  opacity: 0.8;
`;

const LogoLoadingScreen = ({ message = 'Loading QuadBoard...' }) => {
  return (
    <LoadingContainer>
      <LogoContainer>
        <Logo />
        <LoadingText>{message}</LoadingText>
      </LogoContainer>
    </LoadingContainer>
  );
};

export default LogoLoadingScreen; 