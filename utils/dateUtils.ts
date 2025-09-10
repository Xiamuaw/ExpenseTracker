/**
 * 获取当前月份 (YYYY-MM)
 * @returns 当前月份字符串
 */
export const getCurrentMonth = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  return `${year}-${month}`;
};

/**
 * 日期格式化
 * @param date - 日期对象或字符串
 * @param format - 格式字符串 (默认: YYYY-MM-DD)
 * @returns 格式化后的日期字符串
 */
export const formatDate = (
  date: Date | string, 
  format: string = 'YYYY-MM-DD'
): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(d.getTime())) return 'Invalid Date';
  
  const year = d.getFullYear();
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  
  return format
    .replace('YYYY', year.toString())
    .replace('MM', month)
    .replace('DD', day);
};

/**
 * 获取月份天数
 * @param year - 年份
 * @param month - 月份 (1-12)
 * @returns 该月的天数
 */
export const getMonthDays = (year: number, month: number): number => {
  // 月份从0开始计数，所以这里month需要-1
  return new Date(year, month, 0).getDate();
};

/**
 * 生成图表数据集
 * @param data - 原始数据
 * @param type - 图表类型 ('trend' | 'pie')
 * @returns 图表数据集
 */
export const generateChartDataset = (
  data: Record<string, any>, 
  type: 'trend' | 'pie'
): any => {
  if (type === 'trend') {
    return {
      labels: Object.keys(data),
      datasets: [{
        label: '收支趋势',
        data: Object.values(data).map((d: any) => d.income - d.expense),
        borderColor: '#3498db',
        backgroundColor: 'rgba(52, 152, 219, 0.2)',
        tension: 0.3
      }]
    };
  } else {
    return {
      labels: Object.keys(data),
      datasets: [{
        data: Object.values(data),
        backgroundColor: ['#2ecc71', '#e74c3c', '#f39c12', '#9b59b6']
      }]
    };
  }
};