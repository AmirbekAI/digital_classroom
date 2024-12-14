import { createGlobalStyle } from 'styled-components';

const GlobalStyles = createGlobalStyle`
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen,
      Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    background: transparent;
  }

  html, body {
    height: 100%;
    width: 100%;
    background: transparent;
  }

  #root {
    min-height: 100vh;
    background: #f5f5f5;
  }

  /* Override any Mosaic default styles that might cause overlay */
  .mosaic,
  .mosaic-root,
  .mosaic-container {
    background: transparent !important;
    backdrop-filter: none !important;
  }
`;

export default GlobalStyles; 