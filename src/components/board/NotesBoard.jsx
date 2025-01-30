import ReactFlow, { 
  Background, 
  Controls,
  MiniMap,
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useState, useCallback, useEffect } from 'react';
import StickyNote from './StickyNote';
import { Plus } from "@phosphor-icons/react";
import './NotesBoard.css';

const nodeTypes = {
  stickyNote: StickyNote,
};

const defaultEdgeOptions = {
  animated: true,
};

const proOptions = { hideAttribution: true };

const NotesBoard = ({ nodes, edges, setNodes, setEdges, setReactFlowInstance }) => {
  const [reactFlowInstance, setLocalReactFlowInstance] = useState(null);

  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    [setNodes]
  );

  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    [setEdges]
  );

  const onConnect = useCallback((params) => {
    const validConnections = [
      { source: 'rs', target: 'l' },
      { source: 'ls', target: 'r' },
      { source: 'b', target: 't' },
      { source: 'rs', target: 't' },
      { source: 'ls', target: 't' },
      { source: 'b', target: 'l' },
      { source: 'b', target: 'r' },
    ];

    const isValidConnection = validConnections.some(
      conn => 
        conn.source === params.sourceHandle && 
        conn.target === params.targetHandle
    );

    if (isValidConnection) {
      setEdges((eds) => addEdge(params, eds));
    }
  }, [setEdges]);

  const addNote = useCallback(() => {
    const id = `note-${Date.now()}`;
    const newNode = {
      id: id,
      type: 'stickyNote',
      position: { x: Math.random() * 500, y: Math.random() * 500 },
      data: {
        id: id,
        content: '',
        color: '#ffd700',
        onChange: (newContent) => {
          setNodes((nds) =>
            nds.map((node) =>
              node.id === id
                ? { ...node, data: { ...node.data, content: newContent } }
                : node
            )
          );
        },
        onDelete: (nodeId) => {
          setNodes((nds) => nds.filter((node) => node.id !== nodeId));
          setEdges((eds) => eds.filter((edge) => 
            edge.source !== nodeId && edge.target !== nodeId
          ));
        },
        onDuplicate: (nodeId) => {
          setNodes((nds) => {
            const originalNode = nds.find(node => node.id === nodeId);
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
            nds.map((node) =>
              node.id === nodeId
                ? { ...node, data: { ...node.data, color: newColor } }
                : node
            )
          );
        },
      }
    };
    setNodes((nds) => [...nds, newNode]);
  }, [setNodes]);

  const handleInit = useCallback((instance) => {
    console.log("ReactFlow instance initialized:", instance);
    setLocalReactFlowInstance(instance);
    setReactFlowInstance(instance);
  }, [setReactFlowInstance]);

  useEffect(() => {
    console.log("Local ReactFlow instance:", reactFlowInstance);
  }, [reactFlowInstance]);

  return (
    <div className="react-flow-wrapper">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onInit={handleInit}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        proOptions={proOptions}
        fitView
      >
        <Background />
        <Controls />
        <MiniMap 
          position="top-right"
          nodeColor={(node) => node.data.color || '#ffd700'}
          nodeStrokeColor={(node) => node.data.color || '#ffd700'}
        />
      </ReactFlow>
      
      <button className="add-note-button" onClick={addNote}>
        <Plus size={24} />
      </button>
    </div>
  );
};

export default NotesBoard; 