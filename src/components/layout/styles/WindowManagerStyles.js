import styled from 'styled-components';
import { colors } from '../../../styles/theme.js';

export const Container = styled.div`
  width: 100%;
  height: 100%;
  position: relative;
  
  .mosaic {
    height: 100%;
  }

  /* Override Blueprint theme variables */
  .mosaic-blueprint-theme {
    --mosaic-window-toolbar-background: transparent;
    --mosaic-window-toolbar-hover-background: transparent;
    --mosaic-window-toolbar-active-background: transparent;

    .mosaic-window {
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 8px 24px rgba(43, 72, 111, 0.12);
      transition: box-shadow 0.3s ease, transform 0.2s ease;
      
      &:hover {
        box-shadow: 0 12px 32px rgba(43, 72, 111, 0.18);
      }
    }

    .mosaic-window-toolbar {
      color: ${colors.navy};
      padding: 12px 16px;
      cursor: move;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 500;
      font-size: 0.85rem;
      user-select: none;
      position: relative;
      height: 48px;
      backdrop-filter: blur(8px);
      background: rgba(255, 255, 255, 0.85);
      border-bottom: 1px solid rgba(110, 237, 200, 0.2);

      /* Accent line with fully rounded ends */
      &:after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
        width: 98%;
        height: 3px;
        background: ${colors.mint};
        opacity: 0.8;
        box-shadow: 0 0 8px rgba(110, 237, 200, 0.3);
        border-radius: 999px;
        transition: all 0.3s ease;
      }

      /* Title styling */
      .mosaic-window-title {
        font-weight: 600;
        letter-spacing: 0.3px;
        background: linear-gradient(120deg, ${colors.navy}, rgba(43, 72, 111, 0.8));
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        padding-right: 8px;
      }
    }
    
    /* Improve split bar appearance */
    .mosaic-split {
      .mosaic-split-line {
        box-shadow: none;
        background-color: rgba(110, 237, 200, 0.3);
        transition: background-color 0.2s ease;
        
        &:hover {
          background-color: ${colors.mint};
        }
      }
    }
    
    /* Improve drop targets */
    .drop-target-container .drop-target {
      background-color: rgba(110, 237, 200, 0.2);
      border: 2px dashed ${colors.mint};
      transition: all 0.2s ease;
      
      &.drop-target-hover {
        background-color: rgba(110, 237, 200, 0.4);
      }
    }
  }
`; 