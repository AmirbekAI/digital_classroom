import styled from 'styled-components';
import { motion } from 'framer-motion';

const colors = {
  mint: 'rgb(110, 237, 200)',
  navy: 'rgb(43, 72, 111)',
  white: 'rgb(255, 255, 255)'
};

const NoteContainer = styled(motion.div)`
  padding: 15px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(43, 72, 111, 0.1);
  width: 100%;
  max-width: 90%;
  background-color: ${colors.mint};
  position: relative;
  cursor: default;
  
  &:hover {
    box-shadow: 0 4px 8px rgba(43, 72, 111, 0.2);
  }

  * {
    margin: 0;
    padding: 0;
  }

  div {
    margin: 8px 0;
    &:first-child {
      margin-top: 0;
    }
    &:last-child {
      margin-bottom: 0;
    }
  }
  
  .note-title {
    margin-bottom: 16px;
  }

  h2 {
    margin: 0;
    color: ${colors.navy};
  }
`;

const NoteContent = styled.p`
  font-size: 1rem;
  line-height: 1.5;
  color: ${colors.navy};
  text-align: left;
`;

const Note = ({ content, index }) => {
  console.log("Note rendering with content:", content);
  
  return (
    <NoteContainer
      initial={{ opacity: 0, x: -50 }}
      animate={{ opacity: 1, x: 0 }}
      
      whileHover={{ scale: 1.06 }}
    >
      <NoteContent>
        <div dangerouslySetInnerHTML={{ __html: content }} />
      </NoteContent>
    </NoteContainer>
  );
};

export default Note; 