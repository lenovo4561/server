import { Role, Permission } from '../models';
import { Op } from 'sequelize';

class RoleService {
  // 获取角色列表
  async getRoles(page = 1, pageSize = 10, keyword?: string) {
    const offset = (page - 1) * pageSize;
    const where: any = {};

    if (keyword) {
      where[Op.or] = [
        { name: { [Op.like]: `%${keyword}%` } },
        { code: { [Op.like]: `%${keyword}%` } }
      ];
    }

    const { count, rows } = await Role.findAndCountAll({
      where,
      include: [
        {
          model: Permission,
          as: 'permissions',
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

  // 获取所有角色（不分页）
  async getAllRoles() {
    return await Role.findAll({
      where: { status: 1 },
      attributes: ['id', 'name', 'code'],
      order: [['id', 'ASC']]
    });
  }

  // 获取角色详情
  async getRoleById(id: number) {
    const role = await Role.findByPk(id, {
      include: [
        {
          model: Permission,
          as: 'permissions'
        }
      ]
    });

    if (!role) {
      throw new Error('角色不存在');
    }

    return role;
  }

  // 创建角色
  async createRole(data: any) {
    const { name, code, description, permissionIds } = data;

    // 检查角色编码是否已存在
    const existingRole = await Role.findOne({ where: { code } });
    if (existingRole) {
      throw new Error('角色编码已存在');
    }

    // 创建角色
    const role = await Role.create({
      name,
      code,
      description,
      status: 1
    });

    // 分配权限
    if (permissionIds && permissionIds.length > 0) {
      const permissions = await Permission.findAll({
        where: { id: permissionIds }
      });
      await (role as any).setPermissions(permissions);
    }

    return role;
  }

  // 更新角色
  async updateRole(id: number, data: any) {
    const role = await Role.findByPk(id);
    if (!role) {
      throw new Error('角色不存在');
    }

    const { name, code, description, status, permissionIds } = data;

    // 如果修改编码，检查是否已存在
    if (code && code !== role.code) {
      const existingRole = await Role.findOne({ where: { code } });
      if (existingRole) {
        throw new Error('角色编码已存在');
      }
    }

    // 更新角色信息
    const updateData: any = {};
    if (name) updateData.name = name;
    if (code) updateData.code = code;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;

    await role.update(updateData);

    // 更新权限
    if (permissionIds) {
      const permissions = await Permission.findAll({
        where: { id: permissionIds }
      });
      await (role as any).setPermissions(permissions);
    }

    return role;
  }

  // 删除角色
  async deleteRole(id: number) {
    const role = await Role.findByPk(id);
    if (!role) {
      throw new Error('角色不存在');
    }

    await role.destroy();
    return true;
  }

  // 分配权限
  async assignPermissions(roleId: number, permissionIds: number[]) {
    const role = await Role.findByPk(roleId);
    if (!role) {
      throw new Error('角色不存在');
    }

    const permissions = await Permission.findAll({
      where: { id: permissionIds }
    });

    await (role as any).setPermissions(permissions);
    return true;
  }
}

export default new RoleService();
