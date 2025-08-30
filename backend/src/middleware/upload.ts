import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { Request } from 'express';
import { config } from '../config';
import { CustomError } from './errorHandler';

// Ensure upload directory exists
const uploadDir = config.fileUpload.uploadPath;
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb) => {
    // Create subdirectories based on file type
    let subDir = 'general';
    
    if (file.fieldname === 'soilReport') {
      subDir = 'soil-reports';
    } else if (file.fieldname === 'cropImage') {
      subDir = 'crop-images';
    } else if (file.fieldname === 'profileImage') {
      subDir = 'profile-images';
    }
    
    const fullPath = path.join(uploadDir, subDir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
    }
    
    cb(null, fullPath);
  },
  filename: (req: Request, file: Express.Multer.File, cb) => {
    // Generate unique filename with timestamp
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${name}-${uniqueSuffix}${ext}`);
  }
});

// File filter function
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // Check file type
  const allowedTypes = config.fileUpload.allowedImageTypes;
  const fileExt = path.extname(file.originalname).toLowerCase().substring(1);
  
  if (allowedTypes.includes(fileExt)) {
    cb(null, true);
  } else {
    cb(new CustomError(
      `File type not allowed. Allowed types: ${allowedTypes.join(', ')}`,
      400,
      'INVALID_FILE_TYPE'
    ));
  }
};

// Create multer instance
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: config.fileUpload.maxSize, // 10MB default
    files: 5 // Maximum 5 files per request
  }
});

// Specific upload configurations
export const uploadMiddleware = {
  // Single image upload
  single: (fieldName: string) => upload.single(fieldName),
  
  // Multiple images upload
  array: (fieldName: string, maxCount: number = 5) => upload.array(fieldName, maxCount),
  
  // Multiple fields with different file counts
  fields: (fields: Array<{ name: string; maxCount: number }>) => upload.fields(fields),
  
  // Any file upload
  any: () => upload.any()
};

// Error handling middleware for multer
export const handleUploadError = (error: any, req: Request, res: any, next: any) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: {
          message: `File too large. Maximum size is ${config.fileUpload.maxSize / (1024 * 1024)}MB`,
          code: 'FILE_TOO_LARGE'
        }
      });
    }
    
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Too many files uploaded',
          code: 'TOO_MANY_FILES'
        }
      });
    }
    
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Unexpected file field',
          code: 'UNEXPECTED_FILE_FIELD'
        }
      });
    }
  }
  
  next(error);
};

// File cleanup utility
export const cleanupFile = (filePath: string): void => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (error) {
    console.error('Error cleaning up file:', error);
  }
};

// Get file URL
export const getFileUrl = (filePath: string): string => {
  const relativePath = path.relative(uploadDir, filePath);
  return `/uploads/${relativePath.replace(/\\/g, '/')}`;
};

// Validate file dimensions (for images)
export const validateImageDimensions = async (filePath: string, minWidth: number = 100, minHeight: number = 100): Promise<boolean> => {
  try {
    const sharp = await import('sharp');
    const metadata = await sharp.default(filePath).metadata();
    
    if (!metadata.width || !metadata.height) {
      return false;
    }
    
    return metadata.width >= minWidth && metadata.height >= minHeight;
  } catch (error) {
    console.error('Error validating image dimensions:', error);
    return false;
  }
};

export default upload;
