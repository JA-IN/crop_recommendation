import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import db from '../config/database';
import { config } from '../config';
import { logger } from '../utils/logger';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: 'farmer' | 'expert' | 'admin';
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  profileImage?: string;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserData {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role?: 'farmer' | 'expert' | 'admin';
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
}

export interface UpdateUserData {
  name?: string;
  phone?: string;
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  profileImage?: string;
}

export interface UserLoginData {
  email: string;
  password: string;
}

export class UserModel {
  private static tableName = 'users';

  /**
   * Create a new user
   */
  static async create(userData: CreateUserData): Promise<User> {
    try {
      // Hash password
      const saltRounds = config.security.bcryptSaltRounds;
      const hashedPassword = await bcrypt.hash(userData.password, saltRounds);

      const user: Omit<User, 'id' | 'createdAt' | 'updatedAt'> = {
        name: userData.name,
        email: userData.email.toLowerCase(),
        password: hashedPassword,
        phone: userData.phone,
        role: userData.role || 'farmer',
        location: userData.location,
        isVerified: false
      };

      const [createdUser] = await db(this.tableName)
        .insert(user)
        .returning('*');

      logger.info(`User created: ${createdUser.email}`);
      return createdUser;
    } catch (error) {
      logger.error('Error creating user:', error);
      throw error;
    }
  }

  /**
   * Find user by email
   */
  static async findByEmail(email: string): Promise<User | null> {
    try {
      const user = await db(this.tableName)
        .where('email', email.toLowerCase())
        .first();

      return user || null;
    } catch (error) {
      logger.error('Error finding user by email:', error);
      throw error;
    }
  }

  /**
   * Find user by ID
   */
  static async findById(id: string): Promise<User | null> {
    try {
      const user = await db(this.tableName)
        .where('id', id)
        .first();

      return user || null;
    } catch (error) {
      logger.error('Error finding user by ID:', error);
      throw error;
    }
  }

  /**
   * Update user
   */
  static async update(id: string, updateData: UpdateUserData): Promise<User | null> {
    try {
      const [updatedUser] = await db(this.tableName)
        .where('id', id)
        .update({
          ...updateData,
          updatedAt: new Date()
        })
        .returning('*');

      if (updatedUser) {
        logger.info(`User updated: ${updatedUser.email}`);
      }

      return updatedUser || null;
    } catch (error) {
      logger.error('Error updating user:', error);
      throw error;
    }
  }

  /**
   * Change user password
   */
  static async changePassword(id: string, currentPassword: string, newPassword: string): Promise<boolean> {
    try {
      const user = await this.findById(id);
      if (!user) {
        return false;
      }

      // Verify current password
      const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
      if (!isCurrentPasswordValid) {
        return false;
      }

      // Hash new password
      const saltRounds = config.security.bcryptSaltRounds;
      const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

      // Update password
      await db(this.tableName)
        .where('id', id)
        .update({
          password: hashedNewPassword,
          updatedAt: new Date()
        });

      logger.info(`Password changed for user: ${user.email}`);
      return true;
    } catch (error) {
      logger.error('Error changing password:', error);
      throw error;
    }
  }

  /**
   * Verify user password
   */
  static async verifyPassword(email: string, password: string): Promise<User | null> {
    try {
      const user = await this.findByEmail(email);
      if (!user) {
        return null;
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      return isPasswordValid ? user : null;
    } catch (error) {
      logger.error('Error verifying password:', error);
      throw error;
    }
  }

  /**
   * Delete user
   */
  static async delete(id: string): Promise<boolean> {
    try {
      const deletedCount = await db(this.tableName)
        .where('id', id)
        .del();

      if (deletedCount > 0) {
        logger.info(`User deleted: ${id}`);
        return true;
      }

      return false;
    } catch (error) {
      logger.error('Error deleting user:', error);
      throw error;
    }
  }

  /**
   * Get all users with pagination
   */
  static async findAll(page: number = 1, limit: number = 10, role?: string): Promise<{ users: User[]; total: number }> {
    try {
      let query = db(this.tableName);

      if (role) {
        query = query.where('role', role);
      }

      const total = await query.clone().count('* as count').first();
      const users = await query
        .select('id', 'name', 'email', 'phone', 'role', 'location', 'profileImage', 'isVerified', 'createdAt')
        .orderBy('createdAt', 'desc')
        .limit(limit)
        .offset((page - 1) * limit);

      return {
        users,
        total: total ? parseInt(total.count as string) : 0
      };
    } catch (error) {
      logger.error('Error finding all users:', error);
      throw error;
    }
  }

  /**
   * Search users
   */
  static async search(query: string, page: number = 1, limit: number = 10): Promise<{ users: User[]; total: number }> {
    try {
      const searchQuery = `%${query}%`;
      
      let dbQuery = db(this.tableName)
        .where(function() {
          this.where('name', 'ilike', searchQuery)
            .orWhere('email', 'ilike', searchQuery)
            .orWhere('phone', 'ilike', searchQuery);
        });

      const total = await dbQuery.clone().count('* as count').first();
      const users = await dbQuery
        .select('id', 'name', 'email', 'phone', 'role', 'location', 'profileImage', 'isVerified', 'createdAt')
        .orderBy('createdAt', 'desc')
        .limit(limit)
        .offset((page - 1) * limit);

      return {
        users,
        total: total ? parseInt(total.count as string) : 0
      };
    } catch (error) {
      logger.error('Error searching users:', error);
      throw error;
    }
  }

  /**
   * Update user verification status
   */
  static async updateVerificationStatus(id: string, isVerified: boolean): Promise<User | null> {
    try {
      const [updatedUser] = await db(this.tableName)
        .where('id', id)
        .update({
          isVerified,
          updatedAt: new Date()
        })
        .returning('*');

      if (updatedUser) {
        logger.info(`User verification status updated: ${updatedUser.email} - ${isVerified}`);
      }

      return updatedUser || null;
    } catch (error) {
      logger.error('Error updating user verification status:', error);
      throw error;
    }
  }
}

export default UserModel;
