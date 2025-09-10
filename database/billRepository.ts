import type { Bill } from '@/types/bill';

// 创建账单记录
export const createBill = async (db: any, bill: Omit<Bill, 'id'>): Promise<number> => {
  return new Promise((resolve, reject) => {
    db.executeSql({
      sql: `INSERT INTO bills (type, amount, date, category_id, description) 
            VALUES (?, ?, ?, ?, ?)`,
      args: [bill.type, bill.amount, bill.date, bill.category_id, bill.description || null],
      success: (res: any) => {
        const insertId = res.insertId;
        console.log(`Bill created with ID: ${insertId}`);
        resolve(insertId);
      },
      fail: (error: any) => {
        console.error('Failed to create bill', error);
        reject(error);
      }
    });
  });
};

// 按日期查询账单
export const getBillsByDate = async (db: any, date: string): Promise<Bill[]> => {
  return new Promise((resolve, reject) => {
    db.executeSql({
      sql: `SELECT b.*, c.name as category_name 
            FROM bills b 
            JOIN categories c ON b.category_id = c.id 
            WHERE b.date = ? 
            ORDER BY b.created_at DESC`,
      args: [date],
      success: (res: any) => {
        const bills: Bill[] = [];
        for (let i = 0; i < res.rows.length; i++) {
          bills.push(res.rows.item(i));
        }
        resolve(bills);
      },
      fail: (error: any) => {
        console.error(`Failed to get bills for date: ${date}`, error);
        reject(error);
      }
    });
  });
};

// 获取月度账单
export const getMonthlyBills = async (db: any, month: string): Promise<Bill[]> => {
  return new Promise((resolve, reject) => {
    db.executeSql({
      sql: `SELECT b.*, c.name as category_name 
            FROM bills b 
            JOIN categories c ON b.category_id = c.id 
            WHERE strftime('%Y-%m', b.date) = ? 
            ORDER BY b.date DESC, b.created_at DESC`,
      args: [month],
      success: (res: any) => {
        const bills: Bill[] = [];
        for (let i = 0; i < res.rows.length; i++) {
          bills.push(res.rows.item(i));
        }
        resolve(bills);
      },
      fail: (error: any) => {
        console.error(`Failed to get monthly bills for: ${month}`, error);
        reject(error);
      }
    });
  });
};

// 更新账单信息
export const updateBill = async (db: any, bill: Bill): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.executeSql({
      sql: `UPDATE bills 
            SET type = ?, amount = ?, date = ?, category_id = ?, description = ? 
            WHERE id = ?`,
      args: [bill.type, bill.amount, bill.date, bill.category_id, bill.description || null, bill.id],
      success: () => {
        console.log(`Bill updated with ID: ${bill.id}`);
        resolve();
      },
      fail: (error: any) => {
        console.error(`Failed to update bill: ${bill.id}`, error);
        reject(error);
      }
    });
  });
};

// 删除账单记录
export const deleteBill = async (db: any, id: number): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.executeSql({
      sql: `DELETE FROM bills WHERE id = ?`,
      args: [id],
      success: () => {
        console.log(`Bill deleted with ID: ${id}`);
        resolve();
      },
      fail: (error: any) => {
        console.error(`Failed to delete bill: ${id}`, error);
        reject(error);
      }
    });
  });
};