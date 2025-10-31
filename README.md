# QuadBoard - AI-Powered Educational Workspace

QuadBoard is an innovative AI-powered online tutoring platform that provides an interactive workspace for students and educators. It combines real-time audio interaction with AI, note-taking capabilities, code execution, and visual graph generation to create a comprehensive learning environment.

## 🎯 Overview

QuadBoard is an MVP (Minimum Viable Product) of a revolutionary educational technology platform featuring an AI-powered online tutor. The application enables users to interact with an AI tutor through voice commands, receive real-time notes and explanations, create visual concept graphs, and execute Python code directly in the browser.

## ✨ Key Features

### 1. **QuadBoard (Main Workspace)**
- Interactive board interface for organizing notes
- Real-time note generation while the AI tutor explains concepts
- Sticky note system with customizable colors
- Graph visualization capabilities for conceptual understanding

### 2. **Python Editor**
- In-browser Python code execution using Pyodide
- Real-time code generation from AI tutor responses
- Code editing and execution capabilities
- Supports asking the AI for code examples and explanations

### 3. **Audio Visualizer**
- Voice interaction with AI tutor
- Real-time audio input/output visualization
- Start/stop recording controls
- WebSocket-based audio streaming to backend server
- Text WebSocket for receiving AI responses

### 4. **Notes Board (Graph View)**
- Interactive node-based note creation and organization
- Drag-and-drop interface powered by ReactFlow
- Connect notes to create visual relationships
- AI-generated graph layouts with automatic positioning
- Support for Dagre and Force-directed layout algorithms
- Mini-map for navigation in large graphs

## 🛠️ Technology Stack

### Core Framework
- **React 18.3.1** - UI library
- **Vite 5.4.11** - Build tool and dev server

### UI Components & Styling
- **styled-components 6.1.13** - CSS-in-JS styling
- **@blueprintjs/core 5.16.0** - UI component library
- **@blueprintjs/icons 5.15.0** - Icon set
- **@phosphor-icons/react 2.1.7** - Additional icon library
- **framer-motion 11.11.17** - Animation library

### Visualization & Layout
- **reactflow 11.11.4** - Node-based graph visualization
- **react-mosaic-component 6.1.0** - Window layout management
- **@dagrejs/dagre 1.1.4** - Directed graph layout algorithm
- **d3-force 3.0.0** - Force-directed graph layout

### Code Execution
- **pyodide 0.26.4** - Python runtime for the browser
- **ace-builds 1.36.5** - Code editor

### AI & Communication
- **openai 4.73.1** - OpenAI API integration
- **WebSocket** - Real-time communication with backend
- **Audio APIs** - Browser MediaRecorder and AudioContext

### Utilities
- **react-draggable 4.4.6** - Draggable components
- **react-resizable 3.0.5** - Resizable components

### Development Tools
- **ESLint** - Code linting
- **@vitejs/plugin-react** - Vite React plugin

## 📁 Project Structure

```
quad_board/
├── public/                 # Static assets
│   └── vite.svg
├── src/
│   ├── assets/            # Application assets
│   │   ├── quad.png
│   │   └── react.svg
│   ├── components/         # React components
│   │   ├── board/         # Board-related components
│   │   │   ├── AudioVisualizerBoard.jsx
│   │   │   ├── Board.jsx
│   │   │   ├── Note.jsx
│   │   │   ├── NotesBoard.jsx
│   │   │   ├── NoteToolbar.jsx
│   │   │   ├── PythonEditorBoard.jsx
│   │   │   └── StickyNote.jsx
│   │   ├── common/        # Shared components
│   │   │   ├── Input/
│   │   │   ├── LoadingIndicator.jsx
│   │   │   ├── LogoLoadingScreen.jsx
│   │   │   └── WelcomeScreen.jsx
│   │   └── layout/        # Layout components
│   │       ├── Dock.jsx
│   │       ├── WindowManager.jsx
│   │       └── styles/
│   ├── contexts/          # React contexts
│   │   ├── AudioContext.jsx
│   │   └── LayoutContext.jsx
│   ├── handlers/          # Event handlers
│   │   ├── context-manager.js
│   │   └── LLMStreamHandler.jsx
│   ├── services/          # Service modules
│   │   ├── audioStreamer.js
│   │   └── openai.js
│   ├── styles/            # Global styles
│   │   ├── GlobalStyles.js
│   │   ├── mosaic-overrides.css
│   │   ├── theme.js
│   │   └── vite.config.js
│   ├── utils/             # Utility functions
│   │   ├── attention-mechanism.js
│   │   ├── editor-component.js
│   │   ├── fullscreenUtils.js
│   │   └── graphGenerator.js
│   ├── App.jsx           # Main application component
│   ├── main.jsx          # Application entry point
│   └── index.css         # Base styles
├── dist/                  # Build output
├── index.html            # HTML template
├── package.json          # Dependencies
├── vite.config.js       # Vite configuration
└── README.md            # This file
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v16 or higher recommended)
- **npm** or **yarn**
- **Backend Server** running on `localhost:8000` (for audio streaming and WebSocket connections)
- **OpenAI API Key** (set as environment variable)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd quad_board
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```env
VITE_OPENAI_API_KEY=your_openai_api_key_here
```

4. Start the development server:
```bash
npm run dev
```

5. Open your browser and navigate to `http://localhost:5173` (or the port shown in terminal)

### Build for Production

```bash
npm run build
```

The production build will be in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

## 📖 Usage Guide

### Accessing the Dock

Move your mouse to the bottom edge of the screen to reveal the dock with application icons.

### Using the AI Tutor

1. Click on the speaker icon in the dock
2. Click "Start Recording" to activate the AI tutor
3. Speak naturally to interact with the AI
4. The AI will respond with:
   - Real-time notes appearing in the QuadBoard
   - Code generation in the Python Editor
   - Visual graphs in the Notes Board
5. Click "Stop Recording" when finished

### Managing Windows

- Open and close different windows using the dock icons
- Each window provides different functionality:
  - **QuadBoard**: Main workspace with notes
  - **Python Editor**: Code editing and execution
  - **Audio Visualizer**: Voice interaction controls
  - **Notes**: Graph-based note organization

### Customizing Layout

- Resize windows by dragging their edges
- Drag windows to reposition them
- Arrange windows side-by-side for multitasking

### Creating Notes

- In the Notes Board, click the "+" button to add a new sticky note
- Click and drag notes to reposition them
- Connect notes by dragging from one note's connection handle to another
- Edit note content by clicking on it
- Change note colors using the color picker
- Delete notes using the delete button

### Graph Generation

Ask the AI tutor to create a graph, and it will automatically:
- Generate nodes and connections based on the concept
- Apply appropriate layout algorithms (Dagre or Force-directed)
- Position nodes for optimal visualization

## 🔧 Configuration

### Backend Connection

The application expects a backend server running on `localhost:8000` with:
- WebSocket endpoint for audio streaming: `ws://localhost:8000/ws/audio/{clientId}`
- WebSocket endpoint for text communication: `ws://localhost:8000/ws/text/{clientId}`
- HTTP endpoint for health checks: `http://localhost:8000/`

### Layout Algorithms

The graph generator supports two layout algorithms:

1. **Dagre** (default): Hierarchical layout, best for tree-like structures
   - Supports directions: Top-to-Bottom, Bottom-to-Top, Left-to-Right, Right-to-Left

2. **Force-directed**: Physics-based layout, best for dense graphs
   - Adjustable link distance, repulsion strength, and iterations

The system automatically selects the best algorithm based on graph characteristics (node count, edge-to-node ratio).

## 🧪 Development

### Code Structure

- **Components**: Modular React components organized by feature
- **Contexts**: React Context API for global state management (Layout, Audio)
- **Services**: External API integrations and WebSocket management
- **Utils**: Reusable utility functions and algorithms

### Key Features Implementation

- **Audio Streaming**: `AudioStreamer` class handles WebSocket connections and audio recording
- **Graph Generation**: Automatic layout selection and positioning based on graph structure
- **Code Execution**: Pyodide integration for browser-based Python execution
- **Window Management**: Mosaic layout system for flexible window arrangements

## 📝 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_OPENAI_API_KEY` | OpenAI API key for AI features | Yes |

## 🤝 Contributing

This is an MVP project. Contributions are welcome! Please ensure:
- Code follows existing style patterns
- Components are properly documented
- Changes are tested before submitting

## 📄 License

[Add license information here]

## 👥 Authors

[Add author information here]

## 🔮 Future Enhancements

- [ ] Enhanced graph visualization options
- [ ] Additional code language support
- [ ] Collaborative features
- [ ] Export/import functionality
- [ ] Custom theme support
- [ ] Advanced AI tutor capabilities
- [ ] Mobile responsive design

## 🐛 Known Issues

- Backend server must be running for full functionality
- Audio features require browser permissions
- Large graphs may experience performance issues (optimization in progress)

---

**Note**: This is an MVP version. Some features may be experimental or subject to change.
