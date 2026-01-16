/**
 * Utility functions for the client application
 */

/**
 * Safely converts a value to a number for display
 * Handles MySQL DECIMAL fields that return as strings
 * 
 * @param value - The value to convert (number, string, or undefined)
 * @param fallback - Fallback value if conversion fails (default: 0)
 * @returns number
 */
export function toNumber(value: number | string | undefined | null, fallback: number = 0): number {
  if (value === null || value === undefined) return fallback;
  const num = typeof value === 'string' ? parseFloat(value) : value;
  return isNaN(num) ? fallback : num;
}

/**
 * Formats a number as currency (USD)
 * 
 * @param value - The value to format
 * @param fallback - Fallback value if conversion fails (default: 0)
 * @returns string - Formatted currency string (e.g., "$12.50")
 */
export function formatCurrency(value: number | string | undefined | null, fallback: number = 0): string {
  const num = toNumber(value, fallback);
  return `$${num.toFixed(2)}`;
}

/**
 * Formats a date string to locale date string
 * 
 * @param dateString - ISO date string
 * @returns string - Localized date string
 */
export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString();
}

/**
 * Formats a date string to locale date and time string
 * 
 * @param dateString - ISO date string
 * @returns string - Localized date and time string
 */
export function formatDateTime(dateString: string): string {
  return new Date(dateString).toLocaleString();
}

/**
 * Formats a date string to locale time string
 * 
 * @param dateString - ISO date string
 * @returns string - Localized time string
 */
export function formatTime(dateString: string): string {
  return new Date(dateString).toLocaleTimeString();
}

/**
 * Generates a random number within a range
 * 
 * @param min - Minimum value
 * @param max - Maximum value
 * @returns number - Random number with decimals
 */
export function randomInRange(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min + Math.random();
}

/**
 * Calculates a percentage of a value
 * 
 * @param value - The base value
 * @param percentage - The percentage (0-100)
 * @returns number - Calculated percentage value
 */
export function calculatePercentage(value: number, percentage: number): number {
  return value * (percentage / 100);
}
