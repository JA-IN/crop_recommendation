import { Router } from 'express';
import { authenticateToken, optionalAuth, requireRole } from '../middleware/auth';
import { validate, validateQuery, validateParams } from '../middleware/validation';
import { cropSchemas, commonSchemas } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';
import CropModel from '../models/Crop';
import { logger } from '../utils/logger';

const router = Router();

/**
 * @swagger
 * /api/v1/crops/recommendations:
 *   post:
 *     summary: Get crop recommendations based on soil and climate parameters
 *     tags: [Crops]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - soilType
 *               - ph
 *               - nitrogen
 *               - phosphorus
 *               - potassium
 *               - temperature
 *               - rainfall
 *             properties:
 *               soilType:
 *                 type: string
 *               ph:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 14
 *               nitrogen:
 *                 type: number
 *                 minimum: 0
 *               phosphorus:
 *                 type: number
 *                 minimum: 0
 *               potassium:
 *                 type: number
 *                 minimum: 0
 *               temperature:
 *                 type: number
 *                 minimum: -50
 *                 maximum: 60
 *               rainfall:
 *                 type: number
 *                 minimum: 0
 *               season:
 *                 type: string
 *                 enum: [kharif, rabi, zaid]
 *               waterAvailability:
 *                 type: string
 *                 enum: [low, medium, high]
 *     responses:
 *       200:
 *         description: Crop recommendations retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       crop:
 *                         type: object
 *                       confidence:
 *                         type: number
 *                       reasons:
 *                         type: array
 *                         items:
 *                           type: string
 *                       pros:
 *                         type: array
 *                         items:
 *                           type: string
 *                       cons:
 *                         type: array
 *                         items:
 *                           type: string
 */
router.post('/recommendations',
  validate(cropSchemas.getRecommendations),
  asyncHandler(async (req, res) => {
    const params = req.body;

    const recommendations = await CropModel.getRecommendations(params);

    logger.info(`Crop recommendations generated for user: ${req.user?.email || 'anonymous'}`);

    res.json({
      success: true,
      data: recommendations
    });
  })
);

/**
 * @swagger
 * /api/v1/crops:
 *   get:
 *     summary: Get all crops with filtering and pagination
 *     tags: [Crops]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Number of items per page
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           enum: [cereal, pulse, oilseed, vegetable, fruit, spice, fiber, other]
 *         description: Filter by crop category
 *       - in: query
 *         name: season
 *         schema:
 *           type: string
 *           enum: [kharif, rabi, zaid, all]
 *         description: Filter by growing season
 *     responses:
 *       200:
 *         description: Crops retrieved successfully
 */
router.get('/',
  validateQuery(commonSchemas.pagination),
  asyncHandler(async (req, res) => {
    const { page = 1, limit = 20, category, season } = req.query;

    const result = await CropModel.findAll(
      parseInt(page as string),
      parseInt(limit as string),
      category as string,
      season as string
    );

    res.json({
      success: true,
      data: {
        crops: result.crops,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total: result.total,
          pages: Math.ceil(result.total / parseInt(limit as string))
        }
      }
    });
  })
);

/**
 * @swagger
 * /api/v1/crops/search:
 *   get:
 *     summary: Search crops by name, scientific name, or description
 *     tags: [Crops]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *           minLength: 1
 *           maxLength: 100
 *         description: Search query
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Search results retrieved successfully
 */
router.get('/search',
  asyncHandler(async (req, res) => {
    const { q: query, page = 1, limit = 20 } = req.query;

    if (!query || typeof query !== 'string') {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Search query is required',
          code: 'SEARCH_QUERY_REQUIRED'
        }
      });
    }

    const result = await CropModel.search(
      query,
      parseInt(page as string),
      parseInt(limit as string)
    );

    res.json({
      success: true,
      data: {
        crops: result.crops,
        query,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total: result.total,
          pages: Math.ceil(result.total / parseInt(limit as string))
        }
      }
    });
  })
);

/**
 * @swagger
 * /api/v1/crops/{id}:
 *   get:
 *     summary: Get crop by ID
 *     tags: [Crops]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Crop ID
 *     responses:
 *       200:
 *         description: Crop retrieved successfully
 *       404:
 *         description: Crop not found
 */
router.get('/:id',
  validateParams(commonSchemas.id),
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const crop = await CropModel.findById(id);
    if (!crop) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Crop not found',
          code: 'CROP_NOT_FOUND'
        }
      });
    }

    res.json({
      success: true,
      data: {
        crop
      }
    });
  })
);

/**
 * @swagger
 * /api/v1/crops/category/{category}:
 *   get:
 *     summary: Get crops by category
 *     tags: [Crops]
 *     parameters:
 *       - in: path
 *         name: category
 *         required: true
 *         schema:
 *           type: string
 *           enum: [cereal, pulse, oilseed, vegetable, fruit, spice, fiber, other]
 *         description: Crop category
 *     responses:
 *       200:
 *         description: Crops retrieved successfully
 */
router.get('/category/:category',
  asyncHandler(async (req, res) => {
    const { category } = req.params;

    const crops = await CropModel.getByCategory(category);

    res.json({
      success: true,
      data: {
        crops,
        category
      }
    });
  })
);

/**
 * @swagger
 * /api/v1/crops/season/{season}:
 *   get:
 *     summary: Get crops by growing season
 *     tags: [Crops]
 *     parameters:
 *       - in: path
 *         name: season
 *         required: true
 *         schema:
 *           type: string
 *           enum: [kharif, rabi, zaid, all]
 *         description: Growing season
 *     responses:
 *       200:
 *         description: Crops retrieved successfully
 */
router.get('/season/:season',
  asyncHandler(async (req, res) => {
    const { season } = req.params;

    const crops = await CropModel.getBySeason(season);

    res.json({
      success: true,
      data: {
        crops,
        season
      }
    });
  })
);

/**
 * @swagger
 * /api/v1/crops:
 *   post:
 *     summary: Create a new crop (Admin only)
 *     tags: [Crops]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateCropData'
 *     responses:
 *       201:
 *         description: Crop created successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Insufficient permissions
 */
router.post('/',
  authenticateToken,
  requireRole(['admin', 'expert']),
  asyncHandler(async (req, res) => {
    const cropData = req.body;

    const crop = await CropModel.create(cropData);

    logger.info(`Crop created by user: ${req.user?.email}`);

    res.status(201).json({
      success: true,
      data: {
        crop
      }
    });
  })
);

/**
 * @swagger
 * /api/v1/crops/{id}:
 *   put:
 *     summary: Update crop (Admin only)
 *     tags: [Crops]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Crop ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateCropData'
 *     responses:
 *       200:
 *         description: Crop updated successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Crop not found
 */
router.put('/:id',
  authenticateToken,
  requireRole(['admin', 'expert']),
  validateParams(commonSchemas.id),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const updateData = req.body;

    const crop = await CropModel.update(id, updateData);
    if (!crop) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Crop not found',
          code: 'CROP_NOT_FOUND'
        }
      });
    }

    logger.info(`Crop updated by user: ${req.user?.email}`);

    res.json({
      success: true,
      data: {
        crop
      }
    });
  })
);

/**
 * @swagger
 * /api/v1/crops/{id}:
 *   delete:
 *     summary: Delete crop (Admin only)
 *     tags: [Crops]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Crop ID
 *     responses:
 *       200:
 *         description: Crop deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Crop not found
 */
router.delete('/:id',
  authenticateToken,
  requireRole(['admin']),
  validateParams(commonSchemas.id),
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const deleted = await CropModel.delete(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Crop not found',
          code: 'CROP_NOT_FOUND'
        }
      });
    }

    logger.info(`Crop deleted by user: ${req.user?.email}`);

    res.json({
      success: true,
      message: 'Crop deleted successfully'
    });
  })
);

export default router;
