import React, { useState } from 'react';
import { createGraphFromLLMData } from '../utils/graphGenerator';

const LLMStreamHandler = ({ setNodes, setEdges, updateChat }) => {
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState(null);

  const processStreamChunk = async (chunk) => {
    try {
      if (chunk.includes('[[GENERATE_GRAPH]]')) {
        const graphStart = chunk.indexOf('[[GENERATE_GRAPH]]') + '[[GENERATE_GRAPH]]'.length;
        const graphEnd = chunk.indexOf('[[END_GRAPH]]');
        const graphDataString = chunk.substring(graphStart, graphEnd).trim();
        const graphData = JSON.parse(graphDataString);
        createGraphFromLLMData(graphData, setNodes, setEdges);
        
        const cleanChunk = chunk.replace(/\[\[GENERATE_GRAPH\]\].*\[\[END_GRAPH\]\]/s, '');
        if (cleanChunk.trim()) {
          updateChat(cleanChunk);
        }
      } else {
        //else the chunk will be directed to the audio generation function
        updateChat(chunk);
      }
    } catch (error) {
      setError(`Error processing stream chunk: ${error.message}`);
      console.error('Error processing stream chunk:', error);
    }
  };

  const startStreaming = async () => {
    setIsStreaming(true);
    setError(null);

    try {
      // Test scenarios
      const testResponses = [
        "Let me create a concept map about data structures...",
        
        "[[GENERATE_GRAPH]]" + JSON.stringify({
          nodes: [
            { id: "note-1", content: "START", color: "#ffd700", position: { x: 600, y: 50 } },
            { id: "note-2", content: "Initialization", color: "#ff9999", position: { x: 600, y: 200 } },
            { id: "note-3", content: "FULL_LISTENING State", color: "#99ff99", position: { x: 600, y: 400 } },
            { id: "note-4", content: "Process Complete Sentence", color: "#9999ff", position: { x: 400, y: 600 } },
            { id: "note-5", content: "Process Incomplete Sentence", color: "#ffcc99", position: { x: 800, y: 600 } },
            { id: "note-6", content: "INTERRUPT_ONLY State", color: "#66ccff", position: { x: 600, y: 800 } },
            { id: "note-7", content: "Return to FULL_LISTENING State", color: "#ff66cc", position: { x: 400, y: 1000 } },
            { id: "note-8", content: "INTERRUPT Handling", color: "#99ffff", position: { x: 800, y: 1000 } }
          ],
          connections: [
            { from: "note-1", to: "note-2", sourceHandle: "b", targetHandle: "t" },
            { from: "note-2", to: "note-3", sourceHandle: "b", targetHandle: "t" },
            { from: "note-3", to: "note-4", sourceHandle: "ls", targetHandle: "r" },
            { from: "note-3", to: "note-5", sourceHandle: "rs", targetHandle: "l" },
            { from: "note-4", to: "note-6", sourceHandle: "b", targetHandle: "t" },
            { from: "note-5", to: "note-6", sourceHandle: "b", targetHandle: "t" },
            { from: "note-6", to: "note-7", sourceHandle: "ls", targetHandle: "r" },
            { from: "note-6", to: "note-8", sourceHandle: "rs", targetHandle: "l" },
            { from: "note-7", to: "note-3", sourceHandle: "b", targetHandle: "t" },
            { from: "note-8", to: "note-3", sourceHandle: "b", targetHandle: "t" }
          ]
        }) + "[[END_GRAPH]]"
        
          
          
      ];

      // Simulate streaming with delays
      for (const response of testResponses) {
        await new Promise(resolve => setTimeout(resolve, 1500)); // 1.5 second delay
        await processStreamChunk(response);
      }
    } catch (error) {
      setError(`Streaming error: ${error.message}`);
      console.error('Streaming error:', error);
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <div className="llm-stream-handler">
      <button 
        onClick={startStreaming}
        disabled={isStreaming}
      >
        {isStreaming ? 'Generating Graph...' : 'Test Graph Generation'}
      </button>
      
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}
    </div>
  );
};

export default LLMStreamHandler;