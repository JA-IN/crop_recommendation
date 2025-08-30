# 🌾 Krishi Suraksha - Smart India Hackathon 2025

A comprehensive agricultural technology platform that provides crop recommendations, disease diagnosis, weather insights, and government scheme information to farmers.

## 🚀 Features

### Frontend (React + TypeScript)
- **User Authentication** - Secure login/signup with JWT
- **Dashboard** - Personalized farming insights and recommendations
- **Crop Recommendations** - AI-powered crop suggestions based on soil and climate
- **Soil Testing** - Upload soil test reports and manual data entry
- **Disease Diagnosis** - Image-based crop disease detection
- **Weather Integration** - Real-time weather data and agricultural insights
- **Government Schemes** - Information about agricultural support programs
- **Voice Assistant** - AI-powered farming guidance

### Backend (Node.js + Express + TypeScript)
- **RESTful API** - Comprehensive endpoints for all features
- **Authentication System** - JWT-based with role management
- **Database Integration** - PostgreSQL with Knex.js ORM
- **Caching** - Redis for performance optimization
- **File Uploads** - Image processing and storage
- **Validation** - Input validation and sanitization
- **Security** - Rate limiting, CORS, helmet protection

## 🛠️ Technology Stack

### Frontend
- **React 18** - Modern React with hooks
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool
- **Tailwind CSS 4.0** - Utility-first CSS framework
- **HeroUI** - Beautiful UI components
- **Framer Motion** - Smooth animations
- **React Router DOM** - Client-side routing

### Backend
- **Node.js 18+** - JavaScript runtime
- **Express.js** - Web framework
- **TypeScript** - Type-safe development
- **PostgreSQL 12+** - Primary database
- **Redis 6+** - Caching layer
- **Knex.js** - SQL query builder
- **JWT** - Authentication tokens
- **Multer** - File upload handling
- **Sharp** - Image processing
- **Joi** - Data validation
- **Winston** - Logging
- **Swagger** - API documentation

## 📋 Prerequisites

- **Node.js** 18+
- **PostgreSQL** 12+
- **Redis** 6+
- **Git**

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/JA-IN/crop_recommendation.git
cd crop_recommendation
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 3. Backend Setup
```bash
cd backend
npm install
cp env.example .env
# Edit .env with your configuration
npm run db:migrate
npm run db:seed
npm run dev
```

### 4. Environment Configuration
Create `.env` file in backend directory:
```env
# Server
PORT=5000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=krishi_suraksha
DB_USER=your_username
DB_PASSWORD=your_password

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d

# External APIs
OPENWEATHER_API_KEY=your_openweather_api_key
```

## 📚 API Documentation

Once the backend is running, visit:
- **Swagger UI**: `http://localhost:5000/api-docs`
- **API Base URL**: `http://localhost:5000/api/v1`

## 🗄️ Database Schema

### Users Table
- User authentication and profile information
- Role-based access control
- Email verification system

### Crops Table
- Comprehensive crop database
- Growth requirements and characteristics
- Disease and pest information

### Additional tables for:
- Soil test results
- Disease diagnosis records
- Weather data cache
- Government schemes

## 🔐 Authentication

The system uses JWT tokens for authentication:
- **Access Token**: Short-lived (15 minutes)
- **Refresh Token**: Long-lived (7 days)
- **Role-based Access**: Admin, Farmer, Expert roles

## 📁 Project Structure

```
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/          # Application pages
│   │   ├── contexts/       # React contexts
│   │   ├── hooks/          # Custom hooks
│   │   └── utils/          # Utility functions
│   └── package.json
├── backend/                 # Node.js backend application
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── middleware/     # Express middleware
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── utils/          # Utility functions
│   │   └── server.ts       # Main server file
│   ├── database/           # Database migrations and seeds
│   └── package.json
├── SYSTEM_ARCHITECTURE.md  # Detailed system architecture
└── README.md               # This file
```

## 🧪 Testing

```bash
# Frontend tests
cd frontend
npm test

# Backend tests
cd backend
npm test
```

## 🚀 Deployment

### Frontend
```bash
cd frontend
npm run build
# Deploy dist/ folder to your hosting service
```

### Backend
```bash
cd backend
npm run build
npm start
# Use PM2 or similar for production
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is part of Smart India Hackathon 2025.

## 🆘 Support

For support and questions:
- Create an issue in this repository
- Contact the development team

## 🔄 Version History

- **v1.0.0** - Initial release with core features
- **v1.1.0** - Added voice assistant and enhanced AI features
- **v1.2.0** - Performance optimizations and security improvements

---

**Built with ❤️ for Smart India Hackathon 2025**
