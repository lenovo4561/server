import bcrypt from 'bcryptjs';
import { User, Role, Permission } from '../models';
import { generateToken } from '../utils/jwt';

class AuthService {
  // 用户登录
  async login(username: string, password: string) {
    // 查找用户
    const user = await User.findOne({ 
      where: { username },
      include: [
        {
          model: Role,
          as: 'roles',
          include: [
            {
              model: Permission,
              as: 'permissions'
            }
          ]
        }
      ]
    });

    // 1. 检查用户是否存在
    if (!user) {
      throw new Error('该用户不存在，请先注册');
    }

    // 2. 验证密码
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error('密码错误，请重新输入');
    }

    // 3. 检查用户状态（是否被禁用）
    if (user.status !== 1) {
      throw new Error('您的账号已被禁用，请联系管理员');
    }

    // 4. 检查审核状态
    if (user.auditStatus === 0) {
      throw new Error('您的账号正在审核中，请耐心等待管理员审核');
    }

    if (user.auditStatus === 2) {
      const remark = user.auditRemark ? `，原因：${user.auditRemark}` : '';
      throw new Error(`您的账号审核未通过${remark}，请联系管理员`);
    }

    // 5. 审核通过（auditStatus === 1），生成 token
    const token = generateToken({
      id: user.id,
      username: user.username
    });

    // 收集用户权限
    const permissions: string[] = [];
    (user as any).roles?.forEach((role: any) => {
      role.permissions?.forEach((permission: any) => {
        if (!permissions.includes(permission.code)) {
          permissions.push(permission.code);
        }
      });
    });

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar
      },
      roles: (user as any).roles?.map((role: any) => ({
        id: role.id,
        name: role.name,
        code: role.code
      })),
      permissions
    };
  }

  // 用户注册（待审核）
  async register(username: string, password: string, email?: string, phone?: string) {
    // 检查用户名是否已存在
    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) {
      throw new Error('用户名已存在');
    }

    // 检查邮箱是否已存在
    if (email) {
      const existingEmail = await User.findOne({ where: { email } });
      if (existingEmail) {
        throw new Error('邮箱已被使用');
      }
    }

    // 加密密码
    const hashedPassword = await bcrypt.hash(password, 10);

    // 创建用户（待审核状态）
    const user = await User.create({
      username,
      password: hashedPassword,
      email,
      phone,
      status: 1,
      auditStatus: 0 // 待审核
    });

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      auditStatus: user.auditStatus,
      message: '注册成功，请等待管理员审核'
    };
  }

  // 获取用户信息
  async getUserInfo(userId: number) {
    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password'] },
      include: [
        {
          model: Role,
          as: 'roles',
          include: [
            {
              model: Permission,
              as: 'permissions'
            }
          ]
        }
      ]
    });

    if (!user) {
      throw new Error('用户不存在');
    }

    // 收集用户权限
    const permissions: string[] = [];
    const menus: any[] = [];
    
    (user as any).roles?.forEach((role: any) => {
      role.permissions?.forEach((permission: any) => {
        if (!permissions.includes(permission.code)) {
          permissions.push(permission.code);
        }
        if (permission.type === 'menu') {
          menus.push(permission);
        }
      });
    });

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar
      },
      roles: (user as any).roles?.map((role: any) => role.code),
      permissions,
      menus
    };
  }
}

export default new AuthService();
