const WindowContainer = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  
  /* Create stacking context for windows */
  & > * {
    contain: layout style paint;
    
    /* Active window management */
    &:hover, &:focus-within {
      z-index: 10;  /* Higher than default but lower than fullscreen */
    }
  }
`; 