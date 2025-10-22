import { Permission } from '../models';
import { Op } from 'sequelize';

class PermissionService {
  // 获取权限列表
  async getPermissions(type?: string, keyword?: string) {
    const where: any = {};

    if (type) {
      where.type = type;
    }

    if (keyword) {
      where[Op.or] = [
        { name: { [Op.like]: `%${keyword}%` } },
        { code: { [Op.like]: `%${keyword}%` } }
      ];
    }

    const permissions = await Permission.findAll({
      where,
      order: [['sort', 'ASC'], ['id', 'ASC']]
    });

    return permissions;
  }

  // 获取权限树
  async getPermissionTree() {
    const permissions = await Permission.findAll({
      where: { status: 1 },
      order: [['sort', 'ASC'], ['id', 'ASC']]
    });

    // 构建树形结构
    const buildTree = (parentId: number | null = null): any[] => {
      return permissions
        .filter(p => p.parentId === parentId)
        .map(p => ({
          id: p.id,
          name: p.name,
          code: p.code,
          type: p.type,
          path: p.path,
          icon: p.icon,
          children: buildTree(p.id)
        }));
    };

    return buildTree(null);
  }

  // 获取权限详情
  async getPermissionById(id: number) {
    const permission = await Permission.findByPk(id);
    if (!permission) {
      throw new Error('权限不存在');
    }
    return permission;
  }

  // 创建权限
  async createPermission(data: any) {
    const { name, code, type, parentId, path, method, icon, sort } = data;

    // 检查权限编码是否已存在
    const existing = await Permission.findOne({ where: { code } });
    if (existing) {
      throw new Error('权限编码已存在');
    }

    const permission = await Permission.create({
      name,
      code,
      type,
      parentId: parentId || null,
      path,
      method,
      icon,
      sort: sort || 0,
      status: 1
    });

    return permission;
  }

  // 更新权限
  async updatePermission(id: number, data: any) {
    const permission = await Permission.findByPk(id);
    if (!permission) {
      throw new Error('权限不存在');
    }

    const { name, code, type, parentId, path, method, icon, sort, status } = data;

    // 如果修改编码，检查是否已存在
    if (code && code !== permission.code) {
      const existing = await Permission.findOne({ where: { code } });
      if (existing) {
        throw new Error('权限编码已存在');
      }
    }

    await permission.update({
      name: name || permission.name,
      code: code || permission.code,
      type: type || permission.type,
      parentId: parentId !== undefined ? parentId : permission.parentId,
      path: path !== undefined ? path : permission.path,
      method: method !== undefined ? method : permission.method,
      icon: icon !== undefined ? icon : permission.icon,
      sort: sort !== undefined ? sort : permission.sort,
      status: status !== undefined ? status : permission.status
    });

    return permission;
  }

  // 删除权限
  async deletePermission(id: number) {
    const permission = await Permission.findByPk(id);
    if (!permission) {
      throw new Error('权限不存在');
    }

    // 检查是否有子权限
    const children = await Permission.findOne({
      where: { parentId: id }
    });

    if (children) {
      throw new Error('存在子权限，无法删除');
    }

    await permission.destroy();
    return true;
  }
}

export default new PermissionService();
