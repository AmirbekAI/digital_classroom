import { createGlobalStyle } from 'styled-components';
import { typography, colors } from './theme';

const GlobalStyles = createGlobalStyle`
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  *, *::before, *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  html, body {
    font-family: ${typography.fontFamily};
    font-size: 16px;
    line-height: ${typography.lineHeight.normal};
    color: ${colors.navy};
    background-color: #f5f7fa;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    overflow-x: hidden;
    height: 100%;
    width: 100%;
  }

  #root {
    height: 100%;
    width: 100%;
  }

  h1, h2, h3, h4, h5, h6 {
    font-weight: ${typography.fontWeight.bold};
    line-height: ${typography.lineHeight.tight};
    margin-bottom: 0.5em;
  }

  h1 {
    font-size: ${typography.fontSize.xxxl};
  }

  h2 {
    font-size: ${typography.fontSize.xxl};
  }

  h3 {
    font-size: ${typography.fontSize.xl};
  }

  h4 {
    font-size: ${typography.fontSize.lg};
  }

  h5 {
    font-size: ${typography.fontSize.md};
  }

  h6 {
    font-size: ${typography.fontSize.sm};
    font-weight: ${typography.fontWeight.semibold};
  }

  p {
    margin-bottom: 1em;
    line-height: ${typography.lineHeight.normal};
  }

  a {
    color: ${colors.mint};
    text-decoration: none;
    transition: color 0.2s ease;

    &:hover {
      color: ${colors.navy};
    }
  }

  button, input, select, textarea {
    font-family: ${typography.fontFamily};
    font-size: ${typography.fontSize.md};
  }

  button {
    cursor: pointer;
    border: none;
    background: none;
    
    &:focus {
      outline: none;
    }
  }

  img {
    max-width: 100%;
    height: auto;
  }

  /* Custom scrollbar styling */
  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  ::-webkit-scrollbar-track {
    background: rgba(43, 72, 111, 0.05);
    border-radius: 4px;
  }

  ::-webkit-scrollbar-thumb {
    background: rgba(43, 72, 111, 0.2);
    border-radius: 4px;
    
    &:hover {
      background: rgba(43, 72, 111, 0.3);
    }
  }

  /* Utility classes */
  .text-center {
    text-align: center;
  }

  .text-right {
    text-align: right;
  }

  .text-left {
    text-align: left;
  }

  .flex {
    display: flex;
  }

  .flex-col {
    flex-direction: column;
  }

  .items-center {
    align-items: center;
  }

  .justify-center {
    justify-content: center;
  }

  .justify-between {
    justify-content: space-between;
  }

  .w-full {
    width: 100%;
  }

  .h-full {
    height: 100%;
  }
`;

export default GlobalStyles; 