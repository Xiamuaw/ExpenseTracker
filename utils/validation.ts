/**
 * 金额输入验证（数字，小数点后两位）
 * @param value - 输入值
 * @returns 验证结果
 */
export const validateAmount = (value: string | number): boolean => {
  const numValue = typeof value === 'string' ? parseFloat(value) : value;
  
  // 检查是否为有效数字
  if (isNaN(numValue)) return false;
  
  // 检查小数部分
  const stringValue = value.toString();
  if (stringValue.includes('.')) {
    const decimalPart = stringValue.split('.')[1];
    if (decimalPart.length > 2) return false;
  }
  
  // 检查是否为负数
  if (numValue < 0) return false;
  
  return true;
};

/**
 * 日期格式验证 (YYYY-MM-DD)
 * @param dateString - 日期字符串
 * @returns 验证结果
 */
export const validateDate = (dateString: string): boolean => {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateString)) return false;
  
  const date = new Date(dateString);
  const timestamp = date.getTime();
  
  // 检查是否为有效日期
  if (isNaN(timestamp)) return false;
  
  // 检查输入日期是否与解析日期匹配
  return date.toISOString().slice(0, 10) === dateString;
};

/**
 * 输入内容安全过滤 (防止XSS攻击)
 * @param input - 用户输入
 * @returns 安全处理后的字符串
 */
export const sanitizeInput = (input: string): string => {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
};

/**
 * 严格验证金额格式 (支持千分位)
 * @param value - 输入值
 * @returns 验证结果
 */
export const validateAmountInput = (value: string): boolean => {
  const regex = /^(\d{1,3}(,\d{3})*|\d+)(\.\d{1,2})?$/;
  return regex.test(value);
};

/**
 * 日期有效性检查
 * @param dateString - 日期字符串
 * @returns 是否有效
 */
export const checkDateValidity = (dateString: string): boolean => {
  return validateDate(dateString);
};