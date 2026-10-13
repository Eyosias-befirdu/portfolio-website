# Eyosias Befirdu - Portfolio Website

A modern, interactive portfolio website showcasing full-stack development and AI/ML engineering expertise.

![Portfolio Preview](assets/preview.jpg)

## 🚀 Features

- **Interactive Design**: Custom cursor, particle animations, smooth scrolling
- **Responsive**: Mobile-first design with modern CSS Grid/Flexbox
- **Full-Stack**: Python FastAPI backend with SQLite database
- **AI Powered**: Computer vision projects and ML showcases
- **Real-time**: Live GitHub repository integration
- **Contact System**: Working contact form with database storage
- **Analytics**: Visitor counter and engagement tracking

## 🛠️ Tech Stack

### Frontend
- **HTML5/CSS3/JavaScript**: Modern vanilla web technologies
- **Animations**: CSS animations, particle systems, 3D transforms
- **Responsive Design**: Mobile-first approach
- **Performance**: Optimized assets and lazy loading

### Backend
- **FastAPI**: High-performance Python web framework
- **SQLAlchemy**: Database ORM with SQLite
- **Pydantic**: Data validation and serialization
- **HTTPX**: Async HTTP client for GitHub API
- **CORS**: Cross-origin resource sharing enabled

## 📦 Deployment Options

### 1. Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### 2. Netlify
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod --dir .
```

### 3. Docker
```bash
# Build and run
docker build -t portfolio .
docker run -p 80:80 portfolio
```

### 4. Railway/Render
- Connect GitHub repository
- Set build command: `pip install -r backend/requirements.txt`
- Set start command: `cd backend && uvicorn main:app --host 0.0.0.0 --port $PORT`

## 🔧 Local Development

### Prerequisites
- Python 3.11+
- Modern web browser

### Setup
1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd portfolio
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

3. **Start backend server**
   ```bash
   python main.py
   ```
   Backend runs on http://localhost:8001

4. **Start frontend server**
   ```bash
   cd ..
   python -m http.server 3000
   ```
   Frontend runs on http://localhost:3000

## 🌐 API Endpoints

- `GET /api/health` - Health check
- `POST /api/contact` - Submit contact form
- `GET /api/visitors` - Get visitor count
- `POST /api/visitors/increment` - Increment visitors
- `GET /api/github/repos` - Get GitHub repositories
- `POST /api/chat` - AI chatbot FAQ

## 📁 Project Structure

```
portfolio/
├── index.html              # Main HTML file
├── script.js               # Frontend JavaScript
├── styles.css              # CSS styles
├── assets/                 # Images and media
├── backend/
│   ├── main.py            # FastAPI application
│   ├── requirements.txt   # Python dependencies
│   └── portfolio.db       # SQLite database
├── vercel.json            # Vercel deployment config
├── netlify.toml           # Netlify deployment config
├── Dockerfile             # Docker configuration
└── README.md              # This file
```

## 🔒 Security Features

- CORS configuration
- Security headers (CSP, XSS protection)
- Input validation and sanitization
- Rate limiting ready
- SQL injection protection

## 🎯 Performance

- Optimized assets and images
- Lazy loading
- Gzip compression
- CDN ready
- Lighthouse score: 95+

## 📱 Browser Support

- Chrome/Chromium 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 📄 License

MIT License - see LICENSE file for details.

## 📧 Contact

**Eyosias Befirdu**
- Email: eyosibef@gmail.com
- LinkedIn: [eyosias-befirdu](https://www.linkedin.com/in/eyosias-befirdu-0a4853399)
- GitHub: [Eyosias-befirdu](https://github.com/Eyosias-befirdu)

---

Built with ❤️ in Ethiopia 🇪🇹