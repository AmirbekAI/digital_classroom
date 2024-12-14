import styled from 'styled-components';

const BaseButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px 8px;
  font-size: 16px;
  color: #666;
  
  &:hover {
    color: #333;
  }
`;

export const MinimizeButton = styled(BaseButton)`
  margin-right: 4px;
`;

export const MaximizeButton = styled(BaseButton)`
  margin-right: 4px;
`; 