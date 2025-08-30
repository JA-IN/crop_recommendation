import db from '../config/database';
import { logger } from '../utils/logger';

export interface Crop {
  id: string;
  name: string;
  scientificName: string;
  description: string;
  category: 'cereal' | 'pulse' | 'oilseed' | 'vegetable' | 'fruit' | 'spice' | 'fiber' | 'other';
  season: 'kharif' | 'rabi' | 'zaid' | 'all';
  growthPeriod: {
    min: number;
    max: number;
    unit: 'days' | 'months';
  };
  waterRequirement: 'low' | 'medium' | 'high';
  soilType: string[];
  optimalPh: {
    min: number;
    max: number;
  };
  optimalTemperature: {
    min: number;
    max: number;
  };
  optimalRainfall: {
    min: number;
    max: number;
  };
  nutrients: {
    nitrogen: 'low' | 'medium' | 'high';
    phosphorus: 'low' | 'medium' | 'high';
    potassium: 'low' | 'medium' | 'high';
  };
  diseases: string[];
  pests: string[];
  yield: {
    min: number;
    max: number;
    unit: string;
  };
  marketValue: 'low' | 'medium' | 'high';
  governmentSupport: boolean;
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCropData {
  name: string;
  scientificName: string;
  description: string;
  category: 'cereal' | 'pulse' | 'oilseed' | 'vegetable' | 'fruit' | 'spice' | 'fiber' | 'other';
  season: 'kharif' | 'rabi' | 'zaid' | 'all';
  growthPeriod: {
    min: number;
    max: number;
    unit: 'days' | 'months';
  };
  waterRequirement: 'low' | 'medium' | 'high';
  soilType: string[];
  optimalPh: {
    min: number;
    max: number;
  };
  optimalTemperature: {
    min: number;
    max: number;
  };
  optimalRainfall: {
    min: number;
    max: number;
  };
  nutrients: {
    nitrogen: 'low' | 'medium' | 'high';
    phosphorus: 'low' | 'medium' | 'high';
    potassium: 'low' | 'medium' | 'high';
  };
  diseases: string[];
  pests: string[];
  yield: {
    min: number;
    max: number;
    unit: string;
  };
  marketValue: 'low' | 'medium' | 'high';
  governmentSupport: boolean;
  imageUrl?: string;
}

export interface CropRecommendationParams {
  soilType: string;
  ph: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  temperature: number;
  rainfall: number;
  season?: 'kharif' | 'rabi' | 'zaid';
  waterAvailability?: 'low' | 'medium' | 'high';
}

export interface CropRecommendation {
  crop: Crop;
  confidence: number;
  reasons: string[];
  pros: string[];
  cons: string[];
}

export class CropModel {
  private static tableName = 'crops';

  /**
   * Create a new crop
   */
  static async create(cropData: CreateCropData): Promise<Crop> {
    try {
      const crop: Omit<Crop, 'id' | 'createdAt' | 'updatedAt'> = {
        ...cropData,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const [createdCrop] = await db(this.tableName)
        .insert(crop)
        .returning('*');

      logger.info(`Crop created: ${createdCrop.name}`);
      return createdCrop;
    } catch (error) {
      logger.error('Error creating crop:', error);
      throw error;
    }
  }

  /**
   * Find crop by ID
   */
  static async findById(id: string): Promise<Crop | null> {
    try {
      const crop = await db(this.tableName)
        .where('id', id)
        .first();

      return crop || null;
    } catch (error) {
      logger.error('Error finding crop by ID:', error);
      throw error;
    }
  }

  /**
   * Find crop by name
   */
  static async findByName(name: string): Promise<Crop | null> {
    try {
      const crop = await db(this.tableName)
        .where('name', 'ilike', name)
        .first();

      return crop || null;
    } catch (error) {
      logger.error('Error finding crop by name:', error);
      throw error;
    }
  }

  /**
   * Get all crops with filtering and pagination
   */
  static async findAll(
    page: number = 1,
    limit: number = 20,
    category?: string,
    season?: string
  ): Promise<{ crops: Crop[]; total: number }> {
    try {
      let query = db(this.tableName);

      if (category) {
        query = query.where('category', category);
      }

      if (season) {
        query = query.where('season', season);
      }

      const total = await query.clone().count('* as count').first();
      const crops = await query
        .orderBy('name', 'asc')
        .limit(limit)
        .offset((page - 1) * limit);

      return {
        crops,
        total: total ? parseInt(total.count as string) : 0
      };
    } catch (error) {
      logger.error('Error finding all crops:', error);
      throw error;
    }
  }

  /**
   * Search crops
   */
  static async search(
    query: string,
    page: number = 1,
    limit: number = 20
  ): Promise<{ crops: Crop[]; total: number }> {
    try {
      const searchQuery = `%${query}%`;
      
      let dbQuery = db(this.tableName)
        .where(function() {
          this.where('name', 'ilike', searchQuery)
            .orWhere('scientificName', 'ilike', searchQuery)
            .orWhere('description', 'ilike', searchQuery);
        });

      const total = await dbQuery.clone().count('* as count').first();
      const crops = await dbQuery
        .orderBy('name', 'asc')
        .limit(limit)
        .offset((page - 1) * limit);

      return {
        crops,
        total: total ? parseInt(total.count as string) : 0
      };
    } catch (error) {
      logger.error('Error searching crops:', error);
      throw error;
    }
  }

  /**
   * Get crop recommendations based on soil and climate parameters
   */
  static async getRecommendations(params: CropRecommendationParams): Promise<CropRecommendation[]> {
    try {
      // Get all crops
      const allCrops = await db(this.tableName).select('*');
      const recommendations: CropRecommendation[] = [];

      for (const crop of allCrops) {
        let score = 0;
        const reasons: string[] = [];
        const pros: string[] = [];
        const cons: string[] = [];

        // Check soil type compatibility
        if (crop.soilType.includes(params.soilType.toLowerCase())) {
          score += 20;
          reasons.push(`Compatible with ${params.soilType} soil`);
          pros.push(`Well-suited for your soil type`);
        } else {
          score -= 10;
          cons.push(`May not be optimal for ${params.soilType} soil`);
        }

        // Check pH compatibility
        if (params.ph >= crop.optimalPh.min && params.ph <= crop.optimalPh.max) {
          score += 15;
          reasons.push(`pH level (${params.ph}) is optimal for this crop`);
          pros.push(`Optimal pH conditions`);
        } else {
          score -= 8;
          cons.push(`pH level (${params.ph}) is outside optimal range`);
        }

        // Check temperature compatibility
        if (params.temperature >= crop.optimalTemperature.min && params.temperature <= crop.optimalTemperature.max) {
          score += 15;
          reasons.push(`Temperature (${params.temperature}°C) is suitable`);
          pros.push(`Temperature conditions are favorable`);
        } else {
          score -= 8;
          cons.push(`Temperature (${params.temperature}°C) may not be optimal`);
        }

        // Check rainfall compatibility
        if (params.rainfall >= crop.optimalRainfall.min && params.rainfall <= crop.optimalRainfall.max) {
          score += 15;
          reasons.push(`Rainfall (${params.rainfall}mm) is adequate`);
          pros.push(`Sufficient rainfall for growth`);
        } else {
          score -= 8;
          cons.push(`Rainfall (${params.rainfall}mm) may not be sufficient`);
        }

        // Check season compatibility
        if (params.season && (crop.season === params.season || crop.season === 'all')) {
          score += 10;
          reasons.push(`Suitable for ${params.season} season`);
          pros.push(`Perfect timing for planting`);
        } else if (params.season && crop.season !== 'all') {
          score -= 5;
          cons.push(`Not ideal for ${params.season} season`);
        }

        // Check nutrient requirements
        const nutrientScore = this.calculateNutrientScore(crop.nutrients, params);
        score += nutrientScore.score;
        reasons.push(...nutrientScore.reasons);
        pros.push(...nutrientScore.pros);
        cons.push(...nutrientScore.cons);

        // Calculate confidence percentage
        const confidence = Math.max(0, Math.min(100, score));

        if (confidence > 30) { // Only include crops with reasonable confidence
          recommendations.push({
            crop,
            confidence,
            reasons,
            pros,
            cons
          });
        }
      }

      // Sort by confidence (highest first)
      recommendations.sort((a, b) => b.confidence - a.confidence);

      // Return top 10 recommendations
      return recommendations.slice(0, 10);
    } catch (error) {
      logger.error('Error getting crop recommendations:', error);
      throw error;
    }
  }

  /**
   * Calculate nutrient compatibility score
   */
  private static calculateNutrientScore(
    cropNutrients: Crop['nutrients'],
    params: CropRecommendationParams
  ): { score: number; reasons: string[]; pros: string[]; cons: string[] } {
    let score = 0;
    const reasons: string[] = [];
    const pros: string[] = [];
    const cons: string[] = [];

    // Nitrogen compatibility
    const nitrogenLevel = this.getNutrientLevel(params.nitrogen);
    if (cropNutrients.nitrogen === nitrogenLevel) {
      score += 5;
      reasons.push('Nitrogen levels match crop requirements');
      pros.push('Optimal nitrogen conditions');
    } else if (this.isNutrientCompatible(cropNutrients.nitrogen, nitrogenLevel)) {
      score += 3;
      reasons.push('Nitrogen levels are acceptable');
      pros.push('Adequate nitrogen availability');
    } else {
      score -= 3;
      cons.push('Nitrogen levels may need adjustment');
    }

    // Phosphorus compatibility
    const phosphorusLevel = this.getNutrientLevel(params.phosphorus);
    if (cropNutrients.phosphorus === phosphorusLevel) {
      score += 5;
      reasons.push('Phosphorus levels match crop requirements');
      pros.push('Optimal phosphorus conditions');
    } else if (this.isNutrientCompatible(cropNutrients.phosphorus, phosphorusLevel)) {
      score += 3;
      reasons.push('Phosphorus levels are acceptable');
      pros.push('Adequate phosphorus availability');
    } else {
      score -= 3;
      cons.push('Phosphorus levels may need adjustment');
    }

    // Potassium compatibility
    const potassiumLevel = this.getNutrientLevel(params.potassium);
    if (cropNutrients.potassium === potassiumLevel) {
      score += 5;
      reasons.push('Potassium levels match crop requirements');
      pros.push('Optimal potassium conditions');
    } else if (this.isNutrientCompatible(cropNutrients.potassium, potassiumLevel)) {
      score += 3;
      reasons.push('Potassium levels are acceptable');
      pros.push('Adequate potassium availability');
    } else {
      score -= 3;
      cons.push('Potassium levels may need adjustment');
    }

    return { score, reasons, pros, cons };
  }

  /**
   * Get nutrient level based on numeric value
   */
  private static getNutrientLevel(value: number): 'low' | 'medium' | 'high' {
    if (value < 50) return 'low';
    if (value < 150) return 'medium';
    return 'high';
  }

  /**
   * Check if nutrient levels are compatible
   */
  private static isNutrientCompatible(
    required: 'low' | 'medium' | 'high',
    available: 'low' | 'medium' | 'high'
  ): boolean {
    if (required === 'low') return true;
    if (required === 'medium') return available !== 'low';
    return available === 'high';
  }

  /**
   * Update crop
   */
  static async update(id: string, updateData: Partial<CreateCropData>): Promise<Crop | null> {
    try {
      const [updatedCrop] = await db(this.tableName)
        .where('id', id)
        .update({
          ...updateData,
          updatedAt: new Date()
        })
        .returning('*');

      if (updatedCrop) {
        logger.info(`Crop updated: ${updatedCrop.name}`);
      }

      return updatedCrop || null;
    } catch (error) {
      logger.error('Error updating crop:', error);
      throw error;
    }
  }

  /**
   * Delete crop
   */
  static async delete(id: string): Promise<boolean> {
    try {
      const deletedCount = await db(this.tableName)
        .where('id', id)
        .del();

      if (deletedCount > 0) {
        logger.info(`Crop deleted: ${id}`);
        return true;
      }

      return false;
    } catch (error) {
      logger.error('Error deleting crop:', error);
      throw error;
    }
  }

  /**
   * Get crops by category
   */
  static async getByCategory(category: string): Promise<Crop[]> {
    try {
      return await db(this.tableName)
        .where('category', category)
        .orderBy('name', 'asc');
    } catch (error) {
      logger.error('Error getting crops by category:', error);
      throw error;
    }
  }

  /**
   * Get crops by season
   */
  static async getBySeason(season: string): Promise<Crop[]> {
    try {
      return await db(this.tableName)
        .where(function() {
          this.where('season', season)
            .orWhere('season', 'all');
        })
        .orderBy('name', 'asc');
    } catch (error) {
      logger.error('Error getting crops by season:', error);
      throw error;
    }
  }
}

export default CropModel;
