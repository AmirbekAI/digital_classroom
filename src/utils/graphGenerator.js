/**
 * Creates graph data from LLM output and updates the state
 * @param {string|Object} graphData - JSON string or object from LLM
 * @param {Function} setNodes - Function to update nodes state
 * @param {Function} setEdges - Function to update edges state
 */
import dagre from '@dagrejs/dagre';
import { 
  forceSimulation, 
  forceLink, 
  forceManyBody, 
  forceCenter,
  forceCollide 
} from 'd3-force';

// Layout configurations
const LAYOUT_OPTIONS = {
  // Direction options
  TOP_TO_BOTTOM: 'TB',
  BOTTOM_TO_TOP: 'BT',
  LEFT_TO_RIGHT: 'LR',
  RIGHT_TO_LEFT: 'RL',
  // Spacing defaults
  DEFAULT_NODE_WIDTH: 220,
  DEFAULT_NODE_HEIGHT: 100,
  DEFAULT_RANK_SPACING: 150,  // Vertical spacing between ranks
  DEFAULT_NODE_SPACING: 80    // Horizontal spacing between nodes in the same rank
};

/**
 * Applies an automatic layout algorithm to nodes and connections
 * @param {Array} nodes - Array of node objects
 * @param {Array} connections - Array of connection objects
 * @param {Object} options - Layout options
 * @returns {Object} - Object with positioned nodes and connections
 */
const applyDagreLayout = (nodes, connections, options = {}) => {
  const dagreGraph = new dagre.graphlib.Graph().setDefaultEdgeLabel(() => ({}));
  
  // Set graph options with defaults
  const direction = options.direction || LAYOUT_OPTIONS.LEFT_TO_RIGHT;
  const nodeWidth = options.nodeWidth || LAYOUT_OPTIONS.DEFAULT_NODE_WIDTH;
  const nodeHeight = options.nodeHeight || LAYOUT_OPTIONS.DEFAULT_NODE_HEIGHT;
  const rankSeparation = options.rankSeparation || LAYOUT_OPTIONS.DEFAULT_RANK_SPACING;
  const nodeSeparation = options.nodeSeparation || LAYOUT_OPTIONS.DEFAULT_NODE_SPACING;
  
  dagreGraph.setGraph({
    rankdir: direction,
    nodesep: nodeSeparation,
    ranksep: rankSeparation,
    marginx: 50,
    marginy: 50,
    ranker: options.ranker || 'network-simplex'  // Options: 'network-simplex', 'tight-tree', 'longest-path'
  });
  
  // Add nodes to the dagre graph
  nodes.forEach(node => {
    dagreGraph.setNode(node.id, { 
      width: nodeWidth,
      height: nodeHeight,
      // Preserve original data for reference
      original: node
    });
  });
  
  // Add edges to the dagre graph
  connections.forEach(connection => {
    dagreGraph.setEdge(connection.from, connection.to, {
      // Can customize edge properties here if needed
      weight: 1
    });
  });
  
  // Apply the layout
  dagre.layout(dagreGraph);
  
  // Get the positioned nodes
  const positionedNodes = nodes.map(node => {
    const nodeWithPosition = dagreGraph.node(node.id);
    
    // Calculate node position (accounting for center vs corner positioning)
    const x = nodeWithPosition.x - nodeWidth / 2;
    const y = nodeWithPosition.y - nodeHeight / 2;
    
    // Determine appropriate handle positions based on layout direction
    const sourcePosition = direction === 'TB' ? 'bottom' : 
                           direction === 'BT' ? 'top' : 
                           direction === 'LR' ? 'right' : 'left';
                           
    const targetPosition = direction === 'TB' ? 'top' : 
                           direction === 'BT' ? 'bottom' : 
                           direction === 'LR' ? 'left' : 'right';
    
    return {
      ...node,
      position: { x, y },
      sourcePosition,
      targetPosition
    };
  });
  
  return { nodes: positionedNodes, connections };
};

/**
 * Applies a force-directed layout algorithm to nodes and connections
 * @param {Array} nodes - Array of node objects
 * @param {Array} connections - Array of connection objects
 * @param {Object} options - Layout options
 * @returns {Object} - Object with positioned nodes and connections
 */
const applyForceLayout = (nodes, connections, options = {}) => {
  // Default dimensions
  const nodeWidth = options.nodeWidth || LAYOUT_OPTIONS.DEFAULT_NODE_WIDTH;
  const nodeHeight = options.nodeHeight || LAYOUT_OPTIONS.DEFAULT_NODE_HEIGHT;
  
  // Create a copy of nodes with position attributes for d3-force
  const nodesCopy = nodes.map(node => ({
    ...node,
    // Use existing positions if available, otherwise start at center
    x: node.position?.x || 0,
    y: node.position?.y || 0,
    // Store original node dimensions
    width: nodeWidth,
    height: nodeHeight
  }));
  
  // Create links for d3-force from connections
  const links = connections.map(conn => ({
    source: conn.from,
    target: conn.to,
    // Keep original data
    sourceHandle: conn.sourceHandle,
    targetHandle: conn.targetHandle
  }));
  
  // Configure the force simulation
  const simulation = forceSimulation(nodesCopy)
    // Link force keeps connected nodes together
    .force('link', forceLink(links)
      .id(d => d.id)
      .distance(options.linkDistance || 200)
      .strength(options.linkStrength || 0.7)
    )
    // Charge force creates repulsion between nodes
    .force('charge', forceManyBody()
      .strength(options.repulsionStrength || -1000)
      .distanceMax(options.maxDistance || 1000)
    )
    // Center force keeps the graph centered
    .force('center', forceCenter(
      options.centerX || 800, 
      options.centerY || 600
    ))
    // Collision force prevents nodes from overlapping
    .force('collision', forceCollide()
      .radius(d => Math.sqrt(Math.pow(d.width, 2) + Math.pow(d.height, 2)) / 2 + 20)
    );
  
  // Run the simulation synchronously
  // For larger graphs, more iterations provide better layouts
  const iterations = options.iterations || 300;
  for (let i = 0; i < iterations; ++i) {
    simulation.tick();
  }
  
  simulation.stop();
  
  // Convert the simulation results back to the expected format
  const positionedNodes = nodesCopy.map(node => ({
    ...node,
    position: { 
      x: Math.max(0, node.x - nodeWidth / 2), 
      y: Math.max(0, node.y - nodeHeight / 2) 
    }
  }));
  
  return { nodes: positionedNodes, connections };
};

/**
 * Select and apply the appropriate layout algorithm based on the graph structure and options
 */
const applyLayoutAlgorithm = (nodes, connections, options = {}) => {
  const layoutType = options.layoutType || 'dagre';
  
  switch (layoutType) {
    case 'force':
      return applyForceLayout(nodes, connections, options);
    case 'dagre':
    default:
      return applyDagreLayout(nodes, connections, options);
  }
};

export const createGraphFromLLMData = (graphData, setNodes, setEdges) => {
  try {
    const data = typeof graphData === 'string' ? JSON.parse(graphData) : graphData;

    console.log("Graph data-----------------------------------");
    console.log(data);

    // Analyze graph structure to determine the best layout approach
    const nodeCount = data.nodes.length;
    const connectionCount = data.connections.length;
    
    // Calculate edge-to-node ratio to determine graph density
    const edgeToNodeRatio = connectionCount / nodeCount;
    
    // Determine if graph is tree-like or more complex
    const isTreeLike = edgeToNodeRatio < 1.2;
    const isDense = edgeToNodeRatio > 2;
    
    // Choose layout algorithm and options based on graph characteristics
    let layoutType, layoutDirection;
    
    if (isDense) {
      // For dense graphs with many connections, force layout works better
      layoutType = 'force';
      // Force layout specific options can be added later
    } else if (isTreeLike) {
      // For tree-like structures, dagre with horizontal layout
      layoutType = 'dagre';
      layoutDirection = LAYOUT_OPTIONS.LEFT_TO_RIGHT;
    } else {
      // For balanced graphs, dagre with vertical layout
      layoutType = 'dagre';
      layoutDirection = LAYOUT_OPTIONS.TOP_TO_BOTTOM;
    }
    
    // Choose layout options based on graph characteristics
    const layoutOptions = {
      direction: layoutDirection,
      // For larger graphs, increase spacing
      nodeSeparation: nodeCount > 10 ? 120 : LAYOUT_OPTIONS.DEFAULT_NODE_SPACING,
      rankSeparation: nodeCount > 10 ? 200 : LAYOUT_OPTIONS.DEFAULT_RANK_SPACING,
      layoutType: layoutType,
      // Force-specific options
      linkDistance: 200 + (nodeCount * 5), // Increase distance for larger graphs
      repulsionStrength: -800 - (nodeCount * 20), // Stronger repulsion for larger graphs
      iterations: isDense ? 500 : 300 // More iterations for dense graphs
    };
    
    // Apply the selected layout
    const layouted = applyLayoutAlgorithm(data.nodes, data.connections, layoutOptions);
    
    const newNodes = layouted.nodes.map(node => ({
      id: node.id,
      type: 'stickyNote',
      position: node.position,
      // Optionally use sourcePosition/targetPosition if they were set
      ...(node.sourcePosition && { sourcePosition: node.sourcePosition }),
      ...(node.targetPosition && { targetPosition: node.targetPosition }),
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
    
    const newEdges = layouted.connections.map((conn, index) => ({
      id: `edge-${index}`,
      source: conn.from,
      target: conn.to,
      sourceHandle: conn.sourceHandle || null,
      targetHandle: conn.targetHandle || null,
      // Add slight curve to edges for better visibility
      type: 'smoothstep'
    }));

    setNodes(newNodes);
    setEdges(newEdges);

  } catch (error) {
    console.error('Error creating graph from LLM data:', error);
    throw error;
  }
}; 