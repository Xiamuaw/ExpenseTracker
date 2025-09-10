// utils/database.ts

// 数据库配置
const DB_NAME = 'finance_manager.db';

// 数据库初始化脚本
export const initDatabase = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    // 打开数据库
    const db = plus.sqlite.openDatabase({
      name: DB_NAME,
      path: '_doc/' + DB_NAME,
      success: () => {
        console.log('Database opened successfully');
        // 初始化表结构
        databaseInitialization(db)
          .then(() => resolve(db))
          .catch(error => reject(error));
      },
      fail: error => {
        console.error('Failed to open database', error);
        reject(error);
      }
    });
  });
};

// 关闭数据库
export const closeDatabase = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    plus.sqlite.closeDatabase({
      name: DB_NAME,
      success: () => {
        console.log('Database closed successfully');
        resolve();
      },
      fail: error => {
        console.error('Failed to close database', error);
        reject(error);
      }
    });
  });
};

// 数据库初始化脚本
export const databaseInitialization = (db: any): Promise<void> => {
  return new Promise((resolve, reject) => {
    // 创建账单表
    db.executeSql({
      sql: `
        CREATE TABLE IF NOT EXISTS bills (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          type TEXT NOT NULL,
          amount REAL NOT NULL,
          date TEXT NOT NULL,
          category_id INTEGER NOT NULL,
          description TEXT,
          created_at TEXT DEFAULT (strftime('%Y-%m-%d %H:%M:%S', 'now'))
        );
      `,
      success: () => {
        // 创建分类表
        db.executeSql({
          sql: `
            CREATE TABLE IF NOT EXISTS categories (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              name TEXT NOT NULL,
              type TEXT NOT NULL,
              icon TEXT,
              budget REAL
            );
          `,
          success: () => {
            // 创建预算表
            db.executeSql({
              sql: `
                CREATE TABLE IF NOT EXISTS budgets (
                  id INTEGER PRIMARY KEY AUTOINCREMENT,
                  month TEXT NOT NULL UNIQUE,
                  amount REAL NOT NULL,
                  warning_level TEXT DEFAULT 'WARNING'
                );
              `,
              success: async () => {
                try {
                  // 插入默认分类
                  await populateDefaultCategories(db);
                  console.log('Database initialized successfully');
                  resolve();
                } catch (error) {
                  reject(error);
                }
              },
              fail: (error: any): any => reject(error)
            });
          },
          fail: (error: any): any => reject(error)
        });
      },
      fail: (error: any): any  => reject(error)
    });
  });
};

// 填充默认分类
const populateDefaultCategories = (db: any): Promise<void> => {
  return new Promise((resolve) => {
    const defaultCategories = [
      { name: '工资', type: 'INCOME', icon: 'salary' },
      { name: '奖金', type: 'INCOME', icon: 'bonus' },
      { name: '投资', type: 'INCOME', icon: 'investment' },
      { name: '餐饮', type: 'EXPENSE', icon: 'food', budget: 1500 },
      { name: '交通', type: 'EXPENSE', icon: 'transport', budget: 800 },
      { name: '购物', type: 'EXPENSE', icon: 'shopping', budget: 1000 },
      { name: '住房', type: 'EXPENSE', icon: 'housing', budget: 3000 },
      { name: '娱乐', type: 'EXPENSE', icon: 'entertainment', budget: 500 },
    ];
    
    let inserted = 0;
    const total = defaultCategories.length;
    
    if (total === 0) {
      resolve();
      return;
    }
    
    for (const category of defaultCategories) {
      db.executeSql({
        sql: `INSERT OR IGNORE INTO categories (name, type, icon, budget) VALUES (?, ?, ?, ?)`,
        args: [category.name, category.type, category.icon, category.budget || null],
        success: () => {
          inserted++;
          if (inserted === total) {
            resolve();
          }
        },
        fail: (error: any): any  => {
          console.warn(`Failed to insert category: ${category.name}`, error);
          inserted++;
          if (inserted === total) {
            resolve();
          }
        }
      });
    }
  });
};

// 执行SQL查询
export const executeSql = (db: any, sql: string, args?: any[]): Promise<any> => {
  return new Promise((resolve, reject) => {
    db.executeSql({
      sql,
      args: args || [],
      success: (res: any) => resolve(res),
      fail: (error: any) => reject(error)
    });
  });
};

// 查询多条记录
export const queryAll = (db: any, sql: string, args?: any[]): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    db.executeSql({
      sql,
      args: args || [],
      success: (res: any) => {
        const results = [];
        for (let i = 0; i < res.rows.length; i++) {
          results.push(res.rows.item(i));
        }
        resolve(results);
      },
      fail: (error: any) => reject(error)
    });
  });
};

// 查询单条记录
export const queryOne = (db: any, sql: string, args?: any[]): Promise<any> => {
  return new Promise((resolve, reject) => {
    db.executeSql({
      sql,
      args: args || [],
      success: (res: any) => {
        if (res.rows.length > 0) {
          resolve(res.rows.item(0));
        } else {
          resolve(null);
        }
      },
      fail: (error: any) => reject(error)
    });
  });
};