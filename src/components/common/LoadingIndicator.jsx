import React from 'react';
import styled, { keyframes } from 'styled-components';
import { colors } from '../../styles/theme';

const pulse = keyframes`
  0% {
    transform: scale(0.95);
    opacity: 0.7;
  }
  50% {
    transform: scale(1);
    opacity: 1;
  }
  100% {
    transform: scale(0.95);
    opacity: 0.7;
  }
`;

const rotate = keyframes`
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
`;

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  width: 100%;
  padding: 20px;
`;

const Spinner = styled.div`
  width: 48px;
  height: 48px;
  border: 4px solid rgba(110, 237, 200, 0.3);
  border-radius: 50%;
  border-top-color: ${colors.mint};
  animation: ${rotate} 1s linear infinite;
  margin-bottom: 16px;
`;

const LoadingText = styled.p`
  color: ${colors.navy};
  font-size: 16px;
  font-weight: 500;
  margin: 0;
  animation: ${pulse} 1.5s infinite ease-in-out;
`;

const LoadingIndicator = ({ message = 'Loading...' }) => {
  return (
    <LoadingContainer>
      <Spinner />
      <LoadingText>{message}</LoadingText>
    </LoadingContainer>
  );
};

export default LoadingIndicator; 