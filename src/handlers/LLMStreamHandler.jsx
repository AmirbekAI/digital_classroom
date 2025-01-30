// import React, { useState, useEffect } from 'react';
// import { createGraphFromLLMData } from '../utils/graphGenerator';
// import { focusOnNode } from '../utils/attention-mechanism';
// import { getFromContext, addToContext } from './context-manager.js';
// import { generateDynamicPrompt } from '../prompts/main-llm';
// import { generateNotes } from '../services/openai';

// const LLMStreamHandler = ({ setNodes, setEdges, reactFlowInstance }) => {
//   useEffect(() => {
//     console.log("LLMStreamHandler received instance:", reactFlowInstance);
//   }, [reactFlowInstance]);

//   const [isStreaming, setIsStreaming] = useState(false);
//   const [error, setError] = useState(null);


//   const identifyRedirectionFunction = (chunk) => {

//     const content = chunk.slice(1, -1);
//     const data = JSON.parse(content);
    
//     if(data.operation === "GENERATE_GRAPH"){
     
//         //Calling the graph handler
//     } else if (data.operation === "ATTENTION_GRAPH"){
      
//       focusOnNode(data.details.focusNode, reactFlowInstance);

//     } else if (data.operation === "ATTENTION_BOARD"){

//       attentionToBoard(data.details.focusNode);

//     } else if (data.operation === "GET_CONTEXT"){

//       context_array = data.details;
      
//       for (let context in context_array){

//         const retrievedContext = getFromContext(context.type, context.keyWords)

//         generateDynamicPrompt(context.type, retrievedContext)

//       }

//     }
//   }

//   function isToSentToFunction(chunk) {
//     const regex = /^~\{.*\}~$/;
//     return regex.test(chunk);
// }

//   const processStreamChunk = async (chunk) => {
//     let chunkAccumulator = '';
//     chunkAccumulator += chunk;
//     try {
      
//       if (isToSentToFunction(chunk)){
//         identifyRedirectionFunction(chunk);
//       } else {
//       //Else will be sent to the audio generation function. Will be implemented later
//         await Promise.all([async()=>{console.log("Generating notes")}, async()=>{console.log("Generating audio")}])
//       }
//     } catch (error) {
//       setError(`Error processing stream chunk: ${error.message}`);
//       console.error('Error processing stream chunk:', error);
//     }
//   };

//   const startStreaming = async () => {
//     setIsStreaming(true);
//     setError(null);

//     try {
//       // Test scenarios
//       const testResponse = '~["ATTENTION_GRAPH", "note-1734537483650"]~';
    
//       await new Promise(resolve => setTimeout(resolve, 1500));
//       await processStreamChunk(testResponse);
      
//     } catch (error) {
//       setError(`Streaming error: ${error.message}`);
//       console.error('Streaming error:', error);
//     } finally {
//       setIsStreaming(false);
//     }
//   };

//   return (
//     <div className="llm-stream-handler">
//       <button 
//         onClick={startStreaming}
//         disabled={isStreaming}
//       >
//         {isStreaming ? 'Generating Graph...' : 'Test Graph Generation'}
//       </button>
      
//       {error && (
//         <div className="error-message">
//           {error}
//         </div>
//       )}
//     </div>
//   );
// };

// export default LLMStreamHandler;