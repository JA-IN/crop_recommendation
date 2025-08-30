import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { CustomError } from './errorHandler';

export const validate = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error } = schema.validate(req.body);

    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');
      throw new CustomError(`Validation error: ${errorMessage}`, 400, 'VALIDATION_ERROR');
    }

    next();
  };
};

export const validateQuery = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error } = schema.validate(req.query);

    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');
      throw new CustomError(`Query validation error: ${errorMessage}`, 400, 'QUERY_VALIDATION_ERROR');
    }

    next();
  };
};

export const validateParams = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error } = schema.validate(req.params);

    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');
      throw new CustomError(`Parameter validation error: ${errorMessage}`, 400, 'PARAM_VALIDATION_ERROR');
    }

    next();
  };
};

// Common validation schemas
export const commonSchemas = {
  id: Joi.string().uuid().required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(128).required(),
  name: Joi.string().min(2).max(100).required(),
  phone: Joi.string().pattern(/^\+?[\d\s-()]+$/).optional(),
  location: Joi.object({
    latitude: Joi.number().min(-90).max(90).required(),
    longitude: Joi.number().min(-180).max(180).required(),
    address: Joi.string().optional()
  }).optional(),
  pagination: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    sortBy: Joi.string().optional(),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc')
  })
};

// Authentication schemas
export const authSchemas = {
  login: Joi.object({
    email: commonSchemas.email,
    password: commonSchemas.password
  }),

  signup: Joi.object({
    name: commonSchemas.name,
    email: commonSchemas.email,
    password: commonSchemas.password,
    phone: commonSchemas.phone,
    location: commonSchemas.location
  }),

  refreshToken: Joi.object({
    refreshToken: Joi.string().required()
  })
};

// User schemas
export const userSchemas = {
  updateProfile: Joi.object({
    name: commonSchemas.name.optional(),
    phone: commonSchemas.phone,
    location: commonSchemas.location
  }),

  changePassword: Joi.object({
    currentPassword: commonSchemas.password,
    newPassword: commonSchemas.password
  })
};

// Crop recommendation schemas
export const cropSchemas = {
  getRecommendations: Joi.object({
    soilType: Joi.string().required(),
    ph: Joi.number().min(0).max(14).required(),
    nitrogen: Joi.number().min(0).required(),
    phosphorus: Joi.number().min(0).required(),
    potassium: Joi.number().min(0).required(),
    temperature: Joi.number().min(-50).max(60).required(),
    rainfall: Joi.number().min(0).required(),
    season: Joi.string().valid('kharif', 'rabi', 'zaid').optional()
  })
};

// Soil test schemas
export const soilSchemas = {
  submitTest: Joi.object({
    ph: Joi.number().min(0).max(14).required(),
    nitrogen: Joi.number().min(0).required(),
    phosphorus: Joi.number().min(0).required(),
    potassium: Joi.number().min(0).required(),
    organicMatter: Joi.number().min(0).max(100).required(),
    calcium: Joi.number().min(0).required(),
    magnesium: Joi.number().min(0).required(),
    sulfur: Joi.number().min(0).required(),
    location: commonSchemas.location.optional()
  })
};

// Diagnosis schemas
export const diagnosisSchemas = {
  analyzeImage: Joi.object({
    cropType: Joi.string().optional(),
    symptoms: Joi.string().optional(),
    location: commonSchemas.location.optional()
  })
};

// Weather schemas
export const weatherSchemas = {
  getCurrent: Joi.object({
    latitude: Joi.number().min(-90).max(90).required(),
    longitude: Joi.number().min(-180).max(180).required()
  })
};

// Government schemes schemas
export const schemeSchemas = {
  search: Joi.object({
    category: Joi.string().valid('subsidy', 'insurance', 'loan', 'other').optional(),
    search: Joi.string().min(1).max(100).optional(),
    ...commonSchemas.pagination
  })
};

// Assistant schemas
export const assistantSchemas = {
  chat: Joi.object({
    message: Joi.string().min(1).max(1000).required(),
    language: Joi.string().valid('en', 'hi').default('en'),
    context: Joi.object({
      cropType: Joi.string().optional(),
      location: commonSchemas.location.optional(),
      previousMessages: Joi.array().items(Joi.string()).optional()
    }).optional()
  })
};
