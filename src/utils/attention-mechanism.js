export const focusOnNode = (nodeId, reactFlowInstance) => {
    console.log("Focus called with nodeId:", nodeId);
  
    if (!reactFlowInstance || !nodeId) {
      console.log("Missing reactFlowInstance or nodeId");
      return;
    }
  
    // Get all nodes
    const nodes = reactFlowInstance.getNodes();
    const node = nodes.find((n) => n.id === nodeId);
  
    if (!node) {
      console.log("Node not found");
      return;
    }
  
    // Use absolute position if available
    const x = node.positionAbsolute?.x || node.position.x;
    const y = node.positionAbsolute?.y || node.position.y;

    const Zoom = 2;np
  
    console.log("Node positionAbsolute:", { x, y });
  
    // Get the current zoom level
    const currentZoom = reactFlowInstance.getViewport().zoom;
    console.log("Current zoom level:", currentZoom);
  
    // Get the React Flow container dimensions
    const reactFlowBounds = document.querySelector('.react-flow-wrapper').getBoundingClientRect();
    console.log("React Flow container dimensions:", {
      width: reactFlowBounds.width,
      height: reactFlowBounds.height
    });
  
    // Adjust the viewport to align with the sticky note, considering the zoom
    reactFlowInstance.setViewport(
      {
        x: -x * currentZoom,
        y: -y * currentZoom,
        zoom: Zoom,
      },
      { duration: 800 }
    );
  
    // Log the updated viewport for debugging
    const updatedViewport = reactFlowInstance.getViewport();
    console.log("Updated viewport coordinates after focusing:", updatedViewport);
};
  