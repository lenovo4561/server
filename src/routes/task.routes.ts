import Router from 'koa-router';
import taskController from '../controllers/task.controller';
import { koaAuthenticate as authenticate } from '../middleware/auth.middleware';
import { expressToKoa } from '../utils/koa-adapter';

const router = new Router({ prefix: '/tasks' });

// ========== 后台管理接口 ==========

/**
 * @route   GET /api/tasks
 * @desc    获取任务列表(后台管理)
 * @access  Private - Admin
 */
router.get('/', authenticate, expressToKoa(taskController.getTasks.bind(taskController)));

/**
 * @route   GET /api/tasks/:id
 * @desc    获取任务详情
 * @access  Private - Admin
 */
router.get('/:id', authenticate, expressToKoa(taskController.getTaskById.bind(taskController)));

/**
 * @route   POST /api/tasks
 * @desc    创建任务
 * @access  Private - Admin
 */
router.post('/', authenticate, expressToKoa(taskController.createTask.bind(taskController)));

/**
 * @route   PUT /api/tasks/:id
 * @desc    更新任务
 * @access  Private - Admin
 */
router.put('/:id', authenticate, expressToKoa(taskController.updateTask.bind(taskController)));

/**
 * @route   DELETE /api/tasks/:id
 * @desc    删除任务
 * @access  Private - Admin
 */
router.delete('/:id', authenticate, expressToKoa(taskController.deleteTask.bind(taskController)));

/**
 * @route   PUT /api/tasks/status
 * @desc    批量更新任务状态
 * @access  Private - Admin
 */
router.put('/batch/status', authenticate, expressToKoa(taskController.updateTaskStatus.bind(taskController)));

// ========== 任务类型管理 ==========

/**
 * @route   GET /api/tasks/types/list
 * @desc    获取任务类型列表
 * @access  Private - Admin
 */
router.get('/types/list', authenticate, expressToKoa(taskController.getTaskTypes.bind(taskController)));

/**
 * @route   POST /api/tasks/types
 * @desc    创建任务类型
 * @access  Private - Admin
 */
router.post('/types', authenticate, expressToKoa(taskController.createTaskType.bind(taskController)));

/**
 * @route   PUT /api/tasks/types/:id
 * @desc    更新任务类型
 * @access  Private - Admin
 */
router.put('/types/:id', authenticate, expressToKoa(taskController.updateTaskType.bind(taskController)));

/**
 * @route   DELETE /api/tasks/types/:id
 * @desc    删除任务类型
 * @access  Private - Admin
 */
router.delete('/types/:id', authenticate, expressToKoa(taskController.deleteTaskType.bind(taskController)));

export default router;
