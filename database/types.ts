export interface UniSQLResultSet {
  insertId?: number;
  rowsAffected: number;
  rows: {
    length: number;
    item: (index: number) => Record<string, any>;
  };
}

export interface UniSQLiteDatabase {
  executeSql: (options: {
    sql: string;
    args?: any[];
    success?: (res: UniSQLResultSet) => void;
    fail?: (error: any) => void;
  }) => void;
  
  transaction: (callback: (tx: any) => void) => void;
}

// 数据库初始化函数类型
export type DatabaseInitialization = (db: UniSQLiteDatabase) => Promise<void>;

// 数据库事务函数
export type DatabaseTransaction = <T>(
  db: UniSQLiteDatabase, 
  action: () => Promise<T>
) => Promise<T>;

// 错误处理器
export type ErrorHandler = (error: any) => void;