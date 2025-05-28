import styled from 'styled-components';
import { colors } from '../../../styles/theme.js';

export const MinimizeButton = styled.button`
  background: none;
  border: none;
  color: ${colors.navy};
  font-size: 16px;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  cursor: pointer;
  margin-left: 8px;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: rgba(110, 237, 200, 0.2);
  }
  
  &:active {
    transform: scale(0.95);
  }
`;

export const MaximizeButton = styled(MinimizeButton)`
  font-size: 14px;
  
  &:hover {
    background-color: rgba(110, 237, 200, 0.2);
  }
`;

export const PrimaryButton = styled.button`
  background: ${colors.mint};
  color: ${colors.navy};
  border: none;
  border-radius: 8px;
  padding: 10px 16px;
  font-weight: 500;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(110, 237, 200, 0.3);
  
  &:hover {
    background: rgba(110, 237, 200, 0.85);
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(110, 237, 200, 0.4);
  }
  
  &:active {
    transform: translateY(0);
  }
  
  &:disabled {
    background: #e0e0e0;
    color: #a0a0a0;
    cursor: not-allowed;
    box-shadow: none;
    transform: none;
  }
  
  svg {
    margin-right: 8px;
  }
`;

export const SecondaryButton = styled(PrimaryButton)`
  background: transparent;
  border: 2px solid ${colors.mint};
  color: ${colors.navy};
  box-shadow: none;
  
  &:hover {
    background: rgba(110, 237, 200, 0.1);
    box-shadow: 0 4px 12px rgba(110, 237, 200, 0.2);
  }
`;

export const DangerButton = styled(PrimaryButton)`
  background: #f44336;
  color: white;
  box-shadow: 0 2px 8px rgba(244, 67, 54, 0.3);
  
  &:hover {
    background: rgba(244, 67, 54, 0.85);
    box-shadow: 0 4px 12px rgba(244, 67, 54, 0.4);
  }
`;

export const IconButton = styled.button`
  background: none;
  border: none;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: ${colors.navy};
  transition: all 0.2s ease;
  
  &:hover {
    background: rgba(110, 237, 200, 0.2);
  }
  
  &:active {
    transform: scale(0.95);
  }
  
  svg {
    width: 20px;
    height: 20px;
  }
`; 