import { User } from '../models/User';

export class UserRepository {
  async findByUsername(username: string): Promise<User | null> {
    return User.findOne({ where: { username } });
  }

  async findById(id: number): Promise<User | null> {
    return User.findByPk(id);
  }

  async create(data: { username: string; passwordHash: string }): Promise<User> {
    return User.create(data);
  }
}

export const userRepository = new UserRepository();
