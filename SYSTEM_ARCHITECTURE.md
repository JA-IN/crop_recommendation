# Krishi Suraksha - System Architecture

## 🏗️ Overview

Krishi Suraksha is a comprehensive agricultural assistance platform that provides AI-powered crop recommendations, disease diagnosis, weather insights, and government scheme information to farmers. The system is designed with a modern, scalable architecture that separates concerns and provides robust APIs for the frontend application.

## 🎯 System Goals

- **Accessibility**: Provide agricultural expertise to farmers through an intuitive mobile-first interface
- **Intelligence**: Leverage AI/ML for crop recommendations and disease detection
- **Reliability**: Ensure high availability and data consistency
- **Scalability**: Design for future growth and increased user load
- **Security**: Protect user data and ensure secure authentication
- **Performance**: Optimize response times and resource usage

## 🏛️ Architecture Pattern

The system follows a **Layered Architecture** pattern with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React)                        │
├─────────────────────────────────────────────────────────────┤
│                    API Gateway                             │
├─────────────────────────────────────────────────────────────┤
│                    Backend Services                        │
├─────────────────────────────────────────────────────────────┤
│                    Data Layer                              │
├─────────────────────────────────────────────────────────────┤
│                    External Services                        │
└─────────────────────────────────────────────────────────────┘
```

## 🔧 Technology Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **UI Library**: HeroUI (based on Tailwind CSS)
- **State Management**: React Context API
- **Routing**: React Router DOM
- **Animations**: Framer Motion
- **Build Tool**: Vite
- **Styling**: Tailwind CSS 4.0

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL 12+
- **ORM**: Knex.js
- **Cache**: Redis 6+
- **Authentication**: JWT tokens
- **File Upload**: Multer + Sharp
- **Validation**: Joi
- **Logging**: Winston
- **Documentation**: Swagger/OpenAPI

### Infrastructure
- **Database**: PostgreSQL with connection pooling
- **Caching**: Redis for session and data caching
- **File Storage**: Local file system with organized directories
- **External APIs**: OpenWeatherMap, AI services
- **Monitoring**: Winston logging with file rotation

## 🗄️ Database Design

### Core Tables

#### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  role ENUM('farmer', 'expert', 'admin') DEFAULT 'farmer',
  location JSONB,
  profile_image VARCHAR(500),
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Crops Table
```sql
CREATE TABLE crops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  scientific_name VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  category ENUM('cereal', 'pulse', 'oilseed', 'vegetable', 'fruit', 'spice', 'fiber', 'other'),
  season ENUM('kharif', 'rabi', 'zaid', 'all'),
  growth_period JSONB NOT NULL,
  water_requirement ENUM('low', 'medium', 'high'),
  soil_type JSONB NOT NULL,
  optimal_ph JSONB NOT NULL,
  optimal_temperature JSONB NOT NULL,
  optimal_rainfall JSONB NOT NULL,
  nutrients JSONB NOT NULL,
  diseases JSONB,
  pests JSONB,
  yield JSONB NOT NULL,
  market_value ENUM('low', 'medium', 'high'),
  government_support BOOLEAN DEFAULT FALSE,
  image_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Database Relationships
- **One-to-Many**: User → Soil Tests, User → Crop Diagnoses
- **Many-to-Many**: Crops ↔ Soil Types, Crops ↔ Diseases
- **JSON Fields**: Location data, nutrient requirements, growth parameters

## 🔐 Security Architecture

### Authentication & Authorization
- **JWT Tokens**: Secure token-based authentication
- **Role-Based Access Control**: Farmer, Expert, Admin roles
- **Password Security**: bcrypt hashing with configurable salt rounds
- **Token Refresh**: Automatic token renewal mechanism
- **Rate Limiting**: API endpoint protection against abuse

### Data Protection
- **Input Validation**: Joi schema validation for all inputs
- **SQL Injection Prevention**: Parameterized queries via Knex.js
- **File Upload Security**: File type and size validation
- **CORS Configuration**: Controlled cross-origin access
- **Helmet Security**: HTTP security headers

## 📡 API Design

### RESTful API Structure
```
/api/v1/
├── /auth          # Authentication endpoints
├── /users         # User management
├── /crops         # Crop data and recommendations
├── /weather       # Weather data and insights
├── /soil          # Soil analysis
├── /diagnosis     # Disease diagnosis
├── /schemes       # Government schemes
└── /assistant     # AI voice assistant
```

### API Standards
- **HTTP Methods**: GET, POST, PUT, DELETE
- **Status Codes**: Standard HTTP status codes
- **Response Format**: Consistent JSON structure
- **Error Handling**: Standardized error responses
- **Pagination**: Page-based pagination for list endpoints
- **Filtering**: Query parameter-based filtering
- **Sorting**: Configurable sorting options

### Response Format
```json
{
  "success": true,
  "data": { ... },
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "pages": 5
  }
}
```

## 🔄 Data Flow

### 1. User Authentication Flow
```
User Login → Validate Credentials → Generate JWT → Return Token
```

### 2. Crop Recommendation Flow
```
User Input → Validate Parameters → Query Crop Database →
Calculate Scores → Return Ranked Recommendations
```

### 3. Weather Data Flow
```
Location Request → Check Cache → External API Call →
Transform Data → Cache Results → Return Response
```

### 4. File Upload Flow
```
File Upload → Validate File → Process Image →
Store File → Update Database → Return File URL
```

## 🚀 Performance Optimization

### Caching Strategy
- **Redis Cache**: Session data, weather data, crop recommendations
- **Cache TTL**: Configurable time-to-live for different data types
- **Cache Invalidation**: Automatic cache cleanup and updates
- **Cache Keys**: Structured naming convention for easy management

### Database Optimization
- **Connection Pooling**: Efficient database connection management
- **Indexing**: Strategic indexes on frequently queried fields
- **Query Optimization**: Efficient SQL queries with Knex.js
- **Data Pagination**: Limit data transfer for large datasets

### API Performance
- **Compression**: Gzip compression for API responses
- **Rate Limiting**: Prevent API abuse and ensure fair usage
- **Async Processing**: Non-blocking I/O operations
- **Error Handling**: Graceful degradation and fallback responses

## 🔌 External Integrations

### Weather Service
- **Provider**: OpenWeatherMap API
- **Data**: Current weather, forecasts, agricultural insights
- **Caching**: 30-minute cache for current weather, 1-hour for forecasts
- **Fallback**: Mock data when external service is unavailable

### AI Services
- **Crop Recommendations**: Algorithm-based scoring system
- **Disease Diagnosis**: Image analysis for crop health
- **Voice Assistant**: Natural language processing for agricultural queries
- **Fallback**: Rule-based responses when AI services are unavailable

## 📊 Monitoring & Logging

### Logging Strategy
- **Winston Logger**: Structured logging with multiple transports
- **Log Levels**: Error, Warn, Info, HTTP, Debug
- **File Rotation**: Automatic log file management
- **Error Tracking**: Comprehensive error logging with stack traces

### Health Monitoring
- **Health Endpoint**: `/health` for system status
- **Database Connectivity**: Connection status monitoring
- **Redis Connectivity**: Cache service health check
- **External APIs**: Service availability monitoring

## 🚀 Deployment Architecture

### Development Environment
- **Local Development**: Node.js with nodemon for hot reload
- **Database**: Local PostgreSQL instance
- **Cache**: Local Redis instance
- **Environment**: `.env` file configuration

### Production Environment
- **Containerization**: Docker containers for easy deployment
- **Load Balancing**: Nginx reverse proxy for multiple instances
- **Database**: Managed PostgreSQL service
- **Cache**: Managed Redis service
- **File Storage**: Cloud storage for file uploads
- **Monitoring**: Application performance monitoring

## 🔄 Scalability Considerations

### Horizontal Scaling
- **Stateless Design**: No server-side session storage
- **Load Balancing**: Multiple backend instances
- **Database Scaling**: Read replicas for read-heavy operations
- **Cache Distribution**: Redis cluster for high availability

### Vertical Scaling
- **Resource Optimization**: Efficient memory and CPU usage
- **Connection Pooling**: Optimized database connections
- **Async Operations**: Non-blocking I/O for better throughput
- **Code Optimization**: TypeScript compilation and tree shaking

## 🧪 Testing Strategy

### Testing Layers
- **Unit Tests**: Individual function and method testing
- **Integration Tests**: API endpoint testing
- **Database Tests**: Database operation testing
- **End-to-End Tests**: Complete user workflow testing

### Testing Tools
- **Jest**: Test runner and assertion library
- **Supertest**: HTTP endpoint testing
- **Test Coverage**: Code coverage reporting
- **Mock Services**: External service mocking

## 🔒 Security Considerations

### Data Privacy
- **User Data**: Minimal data collection and storage
- **Data Encryption**: Sensitive data encryption at rest
- **Access Control**: Role-based data access
- **Audit Logging**: User action tracking

### API Security
- **HTTPS**: Secure communication protocols
- **Input Sanitization**: Prevent malicious input
- **Rate Limiting**: Prevent API abuse
- **CORS Policy**: Controlled cross-origin access

## 📈 Future Enhancements

### Planned Features
- **Machine Learning**: Enhanced AI-powered recommendations
- **Real-time Updates**: WebSocket connections for live data
- **Mobile App**: Native mobile applications
- **Offline Support**: Service worker for offline functionality
- **Multi-language**: Internationalization support
- **Analytics**: User behavior and system performance analytics

### Technical Improvements
- **Microservices**: Service decomposition for better scalability
- **Event Streaming**: Real-time data processing
- **GraphQL**: Flexible data querying
- **Serverless**: Function-based architecture for specific features

## 📋 Development Guidelines

### Code Standards
- **TypeScript**: Strict type checking and interfaces
- **ESLint**: Code quality and consistency
- **Prettier**: Code formatting standards
- **Git Hooks**: Pre-commit code quality checks

### Documentation
- **API Documentation**: Swagger/OpenAPI specifications
- **Code Comments**: Inline documentation for complex logic
- **README Files**: Comprehensive setup and usage instructions
- **Architecture Diagrams**: Visual system representation

### Version Control
- **Git Flow**: Feature branch development workflow
- **Semantic Versioning**: Version numbering system
- **Changelog**: Documented changes and updates
- **Release Management**: Automated release processes

## 🆘 Support & Maintenance

### Support Channels
- **Documentation**: Comprehensive system documentation
- **Issue Tracking**: GitHub issues for bug reports
- **Community**: Developer community and forums
- **Support Team**: Dedicated technical support

### Maintenance
- **Regular Updates**: Security patches and feature updates
- **Backup Strategy**: Automated database and file backups
- **Monitoring**: 24/7 system monitoring and alerting
- **Disaster Recovery**: Business continuity planning

---

This architecture provides a solid foundation for the Krishi Suraksha platform, ensuring scalability, security, and maintainability while delivering a high-quality user experience for farmers and agricultural experts.
