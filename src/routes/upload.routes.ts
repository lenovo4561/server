import Router from 'koa-router';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { koaAuthenticate as authenticate } from '../middleware/auth.middleware';

const router = new Router({ prefix: '/upload' });

// 确保上传目录存在
const uploadDir = path.join(__dirname, '../../public/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// 配置 multer
const storage = multer.diskStorage({
  destination: function (_req: any, _file: any, cb: any) {
    cb(null, uploadDir);
  },
  filename: function (_req: any, file: any, cb: any) {
    // 生成唯一文件名：时间戳 + 随机数 + 原始扩展名
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 限制 5MB
  },
  fileFilter: (_req: any, file: any, cb: any) => {
    // 只允许图片格式
    const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('只支持上传图片文件（jpg, png, gif, webp）'));
    }
  }
});

// 所有上传路由需要认证
router.use(authenticate);

/**
 * 上传单个图片
 * POST /api/upload/image
 */
router.post('/image', async (ctx) => {
  try {
    await new Promise<void>((resolve, reject) => {
      const uploadSingle = upload.single('file');
      uploadSingle(ctx.req as any, ctx.res as any, (err: any) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });

    const file = (ctx.req as any).file;
    
    if (!file) {
      ctx.status = 400;
      ctx.body = {
        code: 400,
        message: '未选择文件'
      };
      return;
    }

    // 生成访问 URL
    const imageUrl = `/uploads/${file.filename}`;

    ctx.body = {
      code: 200,
      message: '上传成功',
      data: {
        url: imageUrl,
        path: imageUrl,
        filename: file.filename,
        originalname: file.originalname,
        size: file.size,
        mimetype: file.mimetype
      }
    };
  } catch (error: any) {
    console.error('图片上传失败:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: error.message || '上传失败'
    };
  }
});

/**
 * 上传多个图片
 * POST /api/upload/images
 */
router.post('/images', async (ctx) => {
  try {
    await new Promise<void>((resolve, reject) => {
      const uploadMultiple = upload.array('files', 10); // 最多 10 张
      uploadMultiple(ctx.req as any, ctx.res as any, (err: any) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });

    const files = (ctx.req as any).files;

    if (!files || files.length === 0) {
      ctx.status = 400;
      ctx.body = {
        code: 400,
        message: '未选择文件'
      };
      return;
    }

    // 生成所有图片的访问 URL
    const images = files.map((file: any) => ({
      url: `/uploads/${file.filename}`,
      path: `/uploads/${file.filename}`,
      filename: file.filename,
      originalname: file.originalname,
      size: file.size,
      mimetype: file.mimetype
    }));

    ctx.body = {
      code: 200,
      message: '上传成功',
      data: {
        count: images.length,
        images
      }
    };
  } catch (error: any) {
    console.error('图片上传失败:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: error.message || '上传失败'
    };
  }
});

/**
 * 删除图片
 * DELETE /api/upload/image/:filename
 */
router.delete('/image/:filename', async (ctx) => {
  try {
    const { filename } = ctx.params;
    
    // 安全检查：防止路径遍历
    if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      ctx.status = 400;
      ctx.body = {
        code: 400,
        message: '无效的文件名'
      };
      return;
    }

    const filePath = path.join(uploadDir, filename);

    // 检查文件是否存在
    if (!fs.existsSync(filePath)) {
      ctx.status = 404;
      ctx.body = {
        code: 404,
        message: '文件不存在'
      };
      return;
    }

    // 删除文件
    fs.unlinkSync(filePath);

    ctx.body = {
      code: 200,
      message: '删除成功'
    };
  } catch (error: any) {
    console.error('删除图片失败:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '删除失败'
    };
  }
});

export default router;
