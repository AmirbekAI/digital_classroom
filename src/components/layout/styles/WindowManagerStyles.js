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
      border-radius: 10px;
      
    }

    .mosaic-window-toolbar {
      color: ${colors.navy};
      padding: 8px 16px;
      cursor: move;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 500;
      font-size: 0.85rem;
      user-select: none;
      position: relative;
      height: 40px;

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
  }
`; 