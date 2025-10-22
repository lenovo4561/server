import bcrypt from 'bcryptjs';
import { User, Role } from '../models';
import { Op } from 'sequelize';

class UserService {
  // 获取用户列表
  async getUsers(page = 1, pageSize = 10, keyword?: string) {
    const offset = (page - 1) * pageSize;
    const where: any = {};

    if (keyword) {
      where[Op.or] = [
        { username: { [Op.like]: `%${keyword}%` } },
        { email: { [Op.like]: `%${keyword}%` } },
        { phone: { [Op.like]: `%${keyword}%` } }
      ];
    }

    const { count, rows } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password'] },
      include: [
        {
          model: Role,
          as: 'roles',
          attributes: ['id', 'name', 'code']
        }
      ],
      limit: pageSize,
      offset,
      order: [['id', 'DESC']]
    });

    return {
      list: rows,
      total: count,
      page,
      pageSize
    };
  }

  // 获取用户详情
  async getUserById(id: number) {
    const user = await User.findByPk(id, {
      attributes: { exclude: ['password'] },
      include: [
        {
          model: Role,
          as: 'roles'
        }
      ]
    });

    if (!user) {
      throw new Error('用户不存在');
    }

    return user;
  }

  // 创建用户
  async createUser(data: any) {
    const { username, password, email, phone, roleIds } = data;

    // 检查用户名是否已存在
    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) {
      throw new Error('用户名已存在');
    }

    // 加密密码
    const hashedPassword = await bcrypt.hash(password, 10);

    // 创建用户
    const user = await User.create({
      username,
      password: hashedPassword,
      email,
      phone,
      status: 1
    });

    // 分配角色
    if (roleIds && roleIds.length > 0) {
      const roles = await Role.findAll({
        where: { id: roleIds }
      });
      await (user as any).setRoles(roles);
    }

    return user;
  }

  // 更新用户
  async updateUser(id: number, data: any) {
    const user = await User.findByPk(id);
    if (!user) {
      throw new Error('用户不存在');
    }

    const { username, email, phone, status, roleIds, password } = data;

    // 如果修改用户名，检查是否已存在
    if (username && username !== user.username) {
      const existingUser = await User.findOne({ where: { username } });
      if (existingUser) {
        throw new Error('用户名已存在');
      }
    }

    // 更新用户信息
    const updateData: any = {};
    if (username) updateData.username = username;
    if (email !== undefined) updateData.email = email;
    if (phone !== undefined) updateData.phone = phone;
    if (status !== undefined) updateData.status = status;
    
    // 如果要修改密码
    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    await user.update(updateData);

    // 更新角色
    if (roleIds) {
      const roles = await Role.findAll({
        where: { id: roleIds }
      });
      await (user as any).setRoles(roles);
    }

    return user;
  }

  // 删除用户
  async deleteUser(id: number) {
    const user = await User.findByPk(id);
    if (!user) {
      throw new Error('用户不存在');
    }

    await user.destroy();
    return true;
  }
}

export default new UserService();
