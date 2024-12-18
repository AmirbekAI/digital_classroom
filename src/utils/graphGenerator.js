/**
 * Creates graph data from LLM output and updates the state
 * @param {string|Object} graphData - JSON string or object from LLM
 * @param {Function} setNodes - Function to update nodes state
 * @param {Function} setEdges - Function to update edges state
 */
export const createGraphFromLLMData = (graphData, setNodes, setEdges) => {
  try {
    const data = typeof graphData === 'string' ? JSON.parse(graphData) : graphData;

    const newNodes = data.nodes.map(node => ({
      id: node.id,
      type: 'stickyNote',
      position: node.position,
      data: {
        id: node.id,
        content: node.content,
        color: node.color || '#ffd700',
        onChange: (newContent) => {
          setNodes((nds) =>
            nds.map((n) =>
              n.id === node.id
                ? { ...n, data: { ...n.data, content: newContent } }
                : n
            )
          );
        },
        onDelete: (nodeId) => {
          setNodes((nds) => nds.filter((n) => n.id !== nodeId));
          setEdges((eds) => eds.filter((edge) => 
            edge.source !== nodeId && edge.target !== nodeId
          ));
        },
        onDuplicate: (nodeId) => {
          setNodes((nds) => {
            const originalNode = nds.find(n => n.id === nodeId);
            if (!originalNode) return nds;
            
            const duplicateId = `note-${Date.now()}`;
            const duplicateNode = {
              ...originalNode,
              id: duplicateId,
              position: {
                x: originalNode.position.x + 20,
                y: originalNode.position.y + 20
              },
              data: {
                ...originalNode.data,
                id: duplicateId,
                content: originalNode.data.content,
              }
            };
            return [...nds, duplicateNode];
          });
        },
        onColorChange: (nodeId, newColor) => {
          setNodes((nds) =>
            nds.map((n) =>
              n.id === nodeId
                ? { ...n, data: { ...n.data, color: newColor } }
                : n
            )
          );
        },
      }
    }));
    
    const newEdges = data.connections.map((conn, index) => ({
      id: `edge-${index}`,
      source: conn.from,
      target: conn.to,
      sourceHandle: conn.sourceHandle,
      targetHandle: conn.targetHandle
    }));

    setNodes(newNodes);
    setEdges(newEdges);

  } catch (error) {
    console.error('Error creating graph from LLM data:', error);
    throw error;
  }
}; 