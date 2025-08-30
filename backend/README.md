# Krishi Suraksha Backend API

A comprehensive backend API for the Krishi Suraksha agricultural assistance platform, built with Node.js, Express, TypeScript, and PostgreSQL.

## 🚀 Features

- **User Authentication & Authorization** - JWT-based authentication with role-based access control
- **Crop Recommendations** - AI-powered crop suggestions based on soil and climate parameters
- **Weather Integration** - Real-time weather data and agricultural insights
- **Soil Analysis** - Soil test report processing and analysis
- **Crop Disease Diagnosis** - AI-powered disease detection from crop images
- **Government Schemes** - Information about agricultural subsidies and programs
- **Voice Assistant** - Multilingual agricultural Q&A system
- **File Upload** - Secure file handling for images and documents
- **Caching** - Redis-based caching for improved performance
- **API Documentation** - Swagger/OpenAPI documentation

## 🛠️ Technology Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL with Knex.js ORM
- **Cache**: Redis
- **Authentication**: JWT tokens
- **File Upload**: Multer with Sharp image processing
- **Validation**: Joi schema validation
- **Logging**: Winston structured logging
- **Documentation**: Swagger/OpenAPI
- **Testing**: Jest with Supertest

## 📋 Prerequisites

- Node.js 18+ 
- PostgreSQL 12+
- Redis 6+
- npm or yarn

## 🚀 Quick Start

### 1. Clone and Install Dependencies

```bash
cd backend
npm install
```

### 2. Environment Configuration

Copy the environment file and configure your variables:

```bash
cp env.example .env
```

Edit `.env` with your configuration:

```env
# Server Configuration
NODE_ENV=development
PORT=5000

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=krishi_suraksha
DB_USER=postgres
DB_PASSWORD=your_password

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

# External APIs
WEATHER_API_KEY=your_openweathermap_api_key
```

### 3. Database Setup

Create the PostgreSQL database:

```sql
CREATE DATABASE krishi_suraksha;
```

Run migrations:

```bash
npm run db:migrate
```

Seed initial data (optional):

```bash
npm run db:seed
```

### 4. Start Development Server

```bash
npm run dev
```

The server will start on `http://localhost:5000`

## 📚 API Documentation

Once the server is running, you can access the interactive API documentation at:

- **Swagger UI**: `http://localhost:5000/api-docs`
- **Health Check**: `http://localhost:5000/health`

## 🗄️ Database Schema

### Users Table
- `id` - UUID primary key
- `name` - User's full name
- `email` - Unique email address
- `password` - Hashed password
- `phone` - Phone number (optional)
- `role` - User role (farmer, expert, admin)
- `location` - JSON location data
- `profile_image` - Profile picture URL
- `is_verified` - Email verification status
- `created_at` - Account creation timestamp
- `updated_at` - Last update timestamp

### Crops Table
- `id` - UUID primary key
- `name` - Crop name
- `scientific_name` - Scientific name
- `description` - Detailed description
- `category` - Crop category
- `season` - Growing season
- `growth_period` - Growth duration (JSON)
- `water_requirement` - Water needs level
- `soil_type` - Compatible soil types (JSON)
- `optimal_ph` - Optimal pH range (JSON)
- `optimal_temperature` - Temperature range (JSON)
- `optimal_rainfall` - Rainfall requirements (JSON)
- `nutrients` - Nutrient requirements (JSON)
- `diseases` - Common diseases (JSON)
- `pests` - Common pests (JSON)
- `yield` - Expected yield (JSON)
- `market_value` - Market value level
- `government_support` - Government support availability
- `image_url` - Crop image URL
- `created_at` - Record creation timestamp
- `updated_at` - Last update timestamp

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication:

1. **Signup**: `POST /api/v1/auth/signup`
2. **Login**: `POST /api/v1/auth/login`
3. **Refresh Token**: `POST /api/v1/auth/refresh`
4. **Logout**: `POST /api/v1/auth/logout`

Include the JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## 📡 API Endpoints

### Authentication
- `POST /api/v1/auth/signup` - User registration
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - User logout
- `GET /api/v1/auth/me` - Get current user profile

### Users
- `GET /api/v1/users/profile` - Get user profile
- `PUT /api/v1/users/profile` - Update user profile
- `PUT /api/v1/users/change-password` - Change password

### Crops
- `GET /api/v1/crops` - Get all crops
- `GET /api/v1/crops/:id` - Get crop by ID
- `POST /api/v1/crops/recommendations` - Get crop recommendations
- `GET /api/v1/crops/search` - Search crops
- `GET /api/v1/crops/category/:category` - Get crops by category
- `GET /api/v1/crops/season/:season` - Get crops by season

### Weather
- `GET /api/v1/weather/current` - Get current weather
- `GET /api/v1/weather/forecast` - Get weather forecast
- `GET /api/v1/weather/agricultural` - Get agricultural insights

### Soil Analysis
- `POST /api/v1/soil/analyze` - Analyze soil parameters
- `POST /api/v1/soil/upload` - Upload soil test report

### Crop Diagnosis
- `POST /api/v1/diagnosis/analyze-image` - Analyze crop image for diseases

### Government Schemes
- `GET /api/v1/schemes` - Get all schemes
- `GET /api/v1/schemes/search` - Search schemes
- `GET /api/v1/schemes/:id` - Get scheme details

### Voice Assistant
- `POST /api/v1/assistant/chat` - Chat with AI assistant

## 🔧 Development

### Available Scripts

```bash
# Development
npm run dev          # Start development server with hot reload
npm run build        # Build TypeScript to JavaScript
npm run start        # Start production server

# Database
npm run db:migrate   # Run database migrations
npm run db:seed      # Seed database with sample data
npm run db:rollback  # Rollback last migration

# Code Quality
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint issues
npm run test         # Run tests
```

### Project Structure

```
src/
├── config/          # Configuration files
├── controllers/     # Route controllers
├── database/        # Database migrations and seeds
├── middleware/      # Custom middleware
├── models/          # Database models
├── routes/          # API routes
├── services/        # Business logic
├── types/           # TypeScript type definitions
├── utils/           # Utility functions
├── server.ts        # Main server file
└── app.ts          # Express app configuration
```

### Adding New Features

1. **Create Model**: Add database model in `src/models/`
2. **Create Routes**: Add API routes in `src/routes/`
3. **Add Validation**: Define validation schemas in `src/middleware/validation.ts`
4. **Update Documentation**: Add Swagger documentation to routes
5. **Add Tests**: Create test files in `__tests__/` directory

## 🧪 Testing

Run tests:

```bash
npm test                    # Run all tests
npm test -- --watch        # Run tests in watch mode
npm test -- --coverage     # Run tests with coverage
```

## 🚀 Deployment

### Production Build

```bash
npm run build
npm start
```

### Environment Variables for Production

- Set `NODE_ENV=production`
- Configure production database credentials
- Set strong JWT secrets
- Configure Redis for production
- Set up proper CORS origins

### Docker Deployment

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the API documentation at `/api-docs`

## 🔄 API Versioning

The API uses semantic versioning:
- Current version: `v1`
- Base URL: `/api/v1`
- Breaking changes will result in a new major version

## 📊 Performance

- Redis caching for frequently accessed data
- Database connection pooling
- Rate limiting for API endpoints
- Compression middleware for responses
- Efficient database queries with proper indexing
