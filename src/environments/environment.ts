/**
 * Environment Configuration - Configuração de Ambiente
 *
 * Conceitos aplicados:
 * - Environment-specific configuration
 * - Feature flags
 * - API endpoints
 * - Debug settings
 */

export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api',
  wsUrl: 'ws://localhost:3000',

  // Feature flags
  features: {
    enableRealTimeUpdates: true,
    enableOfflineMode: false,
    enableAnalytics: false,
    enablePushNotifications: false,
  },

  // Debug settings
  debug: {
    enableLogging: true,
    enablePerformanceMonitoring: true,
    enableStateLogging: true,
  },

  // Cache settings
  cache: {
    defaultTtl: 5 * 60 * 1000, // 5 minutes
    maxSize: 100, // Max items in cache
  },

  // App metadata
  app: {
    name: 'Task Manager',
    version: '1.0.0',
    buildDate: new Date().toISOString(),
  }
};
