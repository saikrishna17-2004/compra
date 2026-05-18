# Chat-Based Layout Agent

A modern chat interface for transforming design layouts using natural language instructions powered by Claude LLM.

## Features

✨ **Chat Interface** - Conversational layout transformation  
🤖 **Claude LLM Integration** - Intelligent layout reasoning  
📐 **SVG Canvas Preview** - Real-time visualization of layout changes  
🎯 **JSON Transformation** - Precise layout adjustments based on instructions  
💬 **Follow-up Instructions** - Support for multi-step transformations  

## Architecture

### Backend (Node.js + Express)
- REST API for layout transformations
- Claude API integration for intelligent layout reasoning
- Conversation history management
- JSON-based layout processing

### Frontend (React + TypeScript + Vite)
- Modern chat interface with Tailwind CSS styling
- SVG canvas for layout preview
- Real-time layout visualization
- Responsive design

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Anthropic API key for Claude access

### Installation

1. **Clone the repository**
   ```bash
   cd compra
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Edit .env and add your ANTHROPIC_API_KEY
   ```

3. **Setup Frontend**
   ```bash
   cd ../frontend
   npm install
   ```

### Running the Application

**Terminal 1 - Start Backend Server**
```bash
cd backend
npm run dev
# Server will start at http://localhost:3001
```

**Terminal 2 - Start Frontend Dev Server**
```bash
cd frontend
npm run dev
# App will open at http://localhost:5173
```

### Building for Production

**Backend:**
```bash
cd backend
npm run build
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
# Output in dist/ folder
```

## Usage

1. Open the application at `http://localhost:5173`
2. View the current design layout in the canvas preview (left sidebar)
3. Type natural language instructions in the chat input
4. The Claude agent will analyze the instruction and transform the layout
5. View updated layout in real-time
6. Download the updated JSON layout

### Example Instructions

- "Convert this design to 9:16"
- "Make the product image larger"
- "Move the headline to the top"
- "Move the offer badge higher"
- "Make the headline smaller"
- "Increase spacing between elements"
- "Center the product"

## Project Structure

```
compra/
├── backend/
│   ├── src/
│   │   ├── server.ts          # Express server & API endpoints
│   │   ├── claudeService.ts   # Claude LLM integration
│   │   ├── types.ts           # TypeScript interfaces
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.tsx            # Main application component
│   │   ├── ChatInterface.tsx  # Chat UI component
│   │   ├── Canvas.tsx         # SVG layout preview
│   │   ├── types.ts           # TypeScript interfaces
│   │   └── *.css              # Styling
│   ├── index.html
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── package.json
└── README.md
```

## API Endpoints

### POST /api/transform
Transform layout based on user instruction

**Request:**
```json
{
  "instruction": "Move the headline to the top",
  "currentLayout": { /* layout JSON */ },
  "sessionId": "uuid"
}
```

**Response:**
```json
{
  "updatedLayout": { /* transformed layout */ },
  "explanation": "Moved the headline element to Y position 100",
  "changes": [
    "text_1778486306230_8: y: 100 - Headline repositioned to top"
  ]
}
```

### GET /api/history/:sessionId
Retrieve conversation history for a session

### DELETE /api/history/:sessionId
Clear conversation history

## How It Works

1. **Analysis Phase**: Claude analyzes the design layout and identifies semantic roles of elements (headline, product, offer badge, etc.)

2. **Reasoning Phase**: Based on the user instruction, Claude reasons about what transformations should be made

3. **Transformation Phase**: The system applies coordinate and size changes to the layout JSON

4. **Update Phase**: The frontend receives the updated layout and displays it in the canvas preview

5. **Visualization**: The SVG canvas shows the real-time preview of the modified layout

## Technologies Used

**Backend:**
- Express.js - REST API framework
- TypeScript - Type-safe server code
- Anthropic SDK - Claude API integration
- CORS - Cross-origin resource sharing

**Frontend:**
- React 18 - UI library
- TypeScript - Type-safe client code
- Vite - Fast build tool
- Axios - HTTP client
- SVG - Canvas visualization

## Key Features

### Layout Reasoning
The Claude LLM understands design principles and can intelligently:
- Identify semantic roles of elements
- Suggest proportional resizing
- Maintain visual hierarchy
- Adapt to different aspect ratios

### JSON Transformation
Precise JSON modification that:
- Preserves element structure
- Updates coordinates accurately
- Maintains parent-child relationships
- Supports canvas resizing

### Conversation Context
- Maintains chat history per session
- Understands follow-up instructions
- Builds on previous transformations

## Error Handling

The application includes robust error handling for:
- Invalid instructions
- Missing layout data
- API failures
- Network issues

## Limitations & Future Improvements

### Current Limitations
- No PSD parsing (receives pre-converted JSON)
- No final PNG rendering (wireframe preview only)
- Canvas updates are coordinate-based (no advanced layout engines)

### Future Enhancements
- Support for more complex layout algorithms (grid, flexbox)
- Batch transformations
- Layout validation and constraints
- Export to other formats (CSS, SwiftUI)
- Multi-design project management
- Collaborative features

## Development

### Run Tests
```bash
cd backend
npm test
```

### Linting
```bash
npm run lint
```

## License

MIT

## Support

For issues and questions, please refer to the GitHub repository or contact the team.

---

Built with ❤️ for design automation
