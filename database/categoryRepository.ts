import type { Category } from '@/types/category';

// 数据库名称常量
const DB_NAME = 'finance_db';

// SQL参数类型定义
type SqlParam = string | number | boolean | null;
type SqlParams = SqlParam[];

// 初始化数据库
const initDatabase = async (): Promise<void> => {
  return new Promise((resolve, reject) => {
    plus.sqlite.openDatabase({
      name: DB_NAME,
      path: '_doc/finance.db',
      success: () => {
        console.log('数据库打开成功');
        createTables().then(resolve).catch(reject);
      },
      fail: (e) => {
        console.error('数据库打开失败', e);
        reject(e);
      }
    });
  });
};

// 创建表结构（使用多条SQL语句数组）
const createTables = async (): Promise<void> => {
  const sqls = [
    `CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      icon TEXT,
      budget REAL
    )`,
    `CREATE TABLE IF NOT EXISTS budgets (
      month TEXT PRIMARY KEY,
      amount REAL NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS bills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      date TEXT NOT NULL,
      FOREIGN KEY(category_id) REFERENCES categories(id)
    )`
  ];

  await executeBatchSql(sqls); // 使用专门的多条SQL执行方法
};
interface ExecuteSqlOptions {
  name: string;
  sql: string[];
  args?: any[];
  success?: (res: any) => void;
  fail?: (e: any) => void;
}
// 执行单条SQL语句（带参数）
// 单条SQL执行方法
const executeSql = async (
  sql: string,
  args?: SqlParams
): Promise<any> => {
  return new Promise((resolve, reject) => {
    const options: ExecuteSqlOptions = {
      name: DB_NAME,
      sql: [sql],  // 将单条SQL包装成数组
      args: Array.isArray(args) ? args : [],
      success: (res) => resolve(res),
      fail: (e) => reject(e)
    };
    plus.sqlite.executeSql(options);
  });
};
// 执行多条SQL语句（无参数）
const executeBatchSql = async (
  sqls: string[]
): Promise<any> => {
  return new Promise((resolve, reject) => {
    plus.sqlite.executeSql({
      name: DB_NAME,
      sql: sqls, // 直接传入数组
      success: (res) => resolve(res),
      fail: (e) => reject(e)
    });
  });
};

// 智能SQL执行方法（自动判断单条/多条）

// 获取所有分类
export const getAllCategories = async (): Promise<Category[]> => {
  try {
    await initDatabase();
    const result = await executeSql(
      `SELECT * FROM categories ORDER BY type, name`,
      []
    );
    
    return result.map((item: any) => ({
      id: item.id,
      name: item.name,
      type: item.type,
      icon: item.icon || undefined,
      budget: item.budget || undefined
    }));
  } catch (error) {
    console.error('Failed to get all categories', error);
    throw error;
  }
};

// 按月份获取预算
export const getBudgetByMonth = async (month: string): Promise<number> => {
  try {
    await initDatabase();
    const result = await executeSql(
      `SELECT amount FROM budgets WHERE month = ?`,
      [month]
    );
    
    if (result.length > 0) {
      return result[0].amount;
    }
    
    // 如果没有设置该月预算，使用默认预算
    const defaultResult = await executeSql(
      `SELECT SUM(budget) as total FROM categories WHERE type = 'EXPENSE'`,
      []
    );
    
    return defaultResult[0].total || 0;
  } catch (error) {
    console.error(`Failed to get budget for month: ${month}`, error);
    throw error;
  }
};

// 保存预算设置
export const saveBudgetSettings = async (month: string, amount: number): Promise<void> => {
  try {
    await initDatabase();
    await executeSql(
      `INSERT OR REPLACE INTO budgets (month, amount) VALUES (?, ?)`,
      [month, amount]
    );
    console.log(`Budget saved for ${month}: ${amount}`);
  } catch (error) {
    console.error(`Failed to save budget for ${month}`, error);
    throw error;
  }
};

// 管理分类设置（使用事务）
export const manageCategories = async (categories: Category[]): Promise<void> => {
  try {
    await initDatabase();
    
    // 使用事务
    await executeSql('BEGIN TRANSACTION', []);
    
    // 更新现有分类
    for (const category of categories) {
      await executeSql(
        `UPDATE categories SET name = ?, type = ?, icon = ?, budget = ? WHERE id = ?`,
        [
          category.name, 
          category.type, 
          category.icon || null, 
          category.budget || null, 
          category.id
        ]
      );
    }
    
    await executeSql('COMMIT', []);
    console.log('Categories updated successfully');
  } catch (error) {
    await executeSql('ROLLBACK', []);
    console.error('Failed to manage categories', error);
    throw error;
  }
};

// 处理分类变更
export const handleCategoryChange = async (oldCategoryId: number, newCategoryId: number): Promise<void> => {
  try {
    await initDatabase();
    await executeSql(
      `UPDATE bills SET category_id = ? WHERE category_id = ?`,
      [newCategoryId, oldCategoryId]
    );
    console.log(`Category changed from ${oldCategoryId} to ${newCategoryId}`);
  } catch (error) {
    console.error('Failed to handle category change', error);
    throw error;
  }
};

// 批量更新分类（高性能方案）
export const updateCategories = async (categories: Category[]): Promise<void> => {
  try {
    await initDatabase();
    
    // 准备批量SQL语句
    const sqls = [
      'BEGIN TRANSACTION',
      'DELETE FROM categories',
      ...categories.map(category => 
        `INSERT INTO categories (id, name, type, icon, budget) VALUES ` +
        `(${category.id}, '${category.name.replace(/'/g, "''")}', ` +
        `'${category.type}', ` +
        `${category.icon ? `'${category.icon.replace(/'/g, "''")}'` : 'NULL'}, ` +
        `${category.budget || 'NULL'})`
      ),
      'COMMIT'
    ];
    
    // 使用批量执行
    await executeBatchSql(sqls);
    console.log('Categories updated successfully');
  } catch (error) {
    await executeSql('ROLLBACK', []);
    console.error('Failed to update categories', error);
    throw error;
  }
};