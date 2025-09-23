# StudentMate AI 🤖📚

An intelligent Spring AI-powered quiz application that provides mixed question types with AI evaluation capabilities.

## Features ✨

### 🎯 Mixed Quiz System
- **Multiple Choice Questions**: Traditional A/B/C/D format questions
- **Written Response Questions**: Essay-style questions with AI evaluation
- **Smart Distribution**: First 3 questions are multiple choice, last 2 are written responses

### 🧠 AI-Powered Evaluation
- **OpenAI GPT Integration**: Intelligent evaluation of written answers
- **Scoring System**: 0-100 point scoring with detailed feedback
- **Comprehensive Analysis**: AI provides constructive feedback for learning

### 📄 Document Processing
- **PDF Upload**: Upload any PDF document for quiz generation
- **RAG Integration**: Retrieval-Augmented Generation for context-aware questions
- **Vector Search**: Qdrant vector database for efficient document retrieval

### 🎨 Modern UI/UX
- **React Frontend**: Clean, responsive user interface
- **Tailwind CSS**: Beautiful styling and animations
- **Real-time Feedback**: Instant question navigation and progress tracking

## Tech Stack 🛠️

### Backend
- **Spring Boot 3.5.5**: Main application framework
- **Spring AI**: AI integration and chat clients
- **OpenAI GPT**: Language model for quiz generation and evaluation
- **H2 Database**: In-memory database for development
- **Qdrant**: Vector database for document embeddings
- **Maven**: Dependency management

### Frontend
- **React 18**: UI framework
- **Tailwind CSS**: Styling framework
- **Webpack**: Module bundler
- **Axios**: HTTP client for API calls

### Infrastructure
- **Docker Compose**: Container orchestration
- **Qdrant Container**: Vector database deployment

## Getting Started 🚀

### Prerequisites
- Java 21+
- Node.js 18+
- Docker & Docker Compose
- OpenAI API Key
- Tavily Search API Key (optional)

### Environment Setup

1. **Clone the repository**
```bash
git clone https://github.com/omer-karaduman/StudentMateAI.git
cd StudentMateAI
```

2. **Set environment variables**
```bash
# Windows PowerShell
$env:OPENAI_API_KEY = "your-openai-api-key"
$env:TAVILY_SEARCH_API_KEY = "your-tavily-api-key"

# Linux/macOS
export OPENAI_API_KEY="your-openai-api-key"
export TAVILY_SEARCH_API_KEY="your-tavily-api-key"
```

3. **Start infrastructure services**
```bash
docker-compose up -d
```

4. **Install frontend dependencies**
```bash
cd frontend
npm install
```

5. **Start the backend**
```bash
# From project root
./mvnw spring-boot:run
```

6. **Start the frontend**
```bash
# In another terminal, from frontend directory
npm start
```

### Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080
- **H2 Database Console**: http://localhost:8080/h2-console

## API Endpoints 📡

### Quiz Management
- `POST /api/quiz/generate-structured` - Generate mixed quiz from document
- `POST /api/quiz/evaluate-answer` - Evaluate written answers with AI

### Document Management
- `POST /api/documents/upload` - Upload PDF documents
- `GET /api/documents/list` - List uploaded documents

### Other Features
- `POST /api/chat` - General chat functionality
- `POST /api/flashcards/generate` - Generate flashcards
- `POST /api/helpdesk/create` - Create help desk tickets

## Configuration ⚙️

### Application Properties
Key configurations in `src/main/resources/application.properties`:

```properties
# Database
spring.datasource.url=jdbc:h2:file:~/chatmemory
spring.h2.console.enabled=true

# AI Configuration
spring.ai.openai.api-key=${OPENAI_API_KEY}
spring.ai.vectorstore.qdrant.host=localhost
spring.ai.vectorstore.qdrant.port=6333

# File Upload
spring.servlet.multipart.max-file-size=50MB
```

## Project Structure 📁

```
StudentMateAI/
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/       # React components
│   │   └── services/         # API services
├── src/main/java/com/burak/openai/
│   ├── config/              # Spring configurations
│   ├── controller/          # REST controllers
│   ├── model/               # Data models
│   ├── service/             # Business logic
│   └── rag/                 # RAG implementations
├── src/main/resources/
│   ├── promptTemplates/     # AI prompt templates
│   └── schema/              # Database schemas
└── docker-compose.yml       # Infrastructure setup
```

## Contributing 🤝

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License 📝

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments 🙏

- [Spring AI](https://github.com/spring-projects/spring-ai) for AI integration framework
- [OpenAI](https://openai.com/) for GPT models
- [Qdrant](https://qdrant.tech/) for vector database
- [React](https://reactjs.org/) for the frontend framework
- [Tailwind CSS](https://tailwindcss.com/) for styling

---

**Made with ❤️ by [Omer Karaduman](https://github.com/omer-karaduman)**