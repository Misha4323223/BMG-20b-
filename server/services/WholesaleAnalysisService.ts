/**
 * WholesaleAnalysisService - Централизованный сервис для анализа оптового сайта
 * Предоставляет функции для поиска товаров, получения цен и остатков
 */
import { WholesitePuppeteerService } from './WholesitePuppeteerService.js';

interface ProductInfo {
  name: string;
  price: string;
  availability: string;
  category: string;
  description?: string;
  imageUrl?: string;
  stockQuantity?: number;
  discountPrice?: string;
}

interface CategoryInfo {
  name: string;
  productCount: number;
  products: ProductInfo[];
  subcategories?: string[];
}

interface WholesaleAnalysisResult {
  totalProducts: number;
  categories: CategoryInfo[];
  recommendedProducts: ProductInfo[];
  priceRange: {
    min: number;
    max: number;
    average: number;
  };
  analysisDate: Date;
}

export class WholesaleAnalysisService {
  private puppeteerService: WholesitePuppeteerService;
  private credentials: any;

  constructor(credentials: any) {
    this.credentials = credentials;
    this.puppeteerService = new WholesitePuppeteerService();
  }

  /**
   * Создает экземпляр сервиса с проверкой подключения
   */
  static async create(credentials: any): Promise<WholesaleAnalysisService | null> {
    try {
      const service = new WholesaleAnalysisService(credentials);
      
      // Проверяем подключение к оптовому сайту
      const isConnected = await service.testConnection();
      if (!isConnected) {
        console.log('❌ WholesaleAnalysisService: Не удалось подключиться к оптовому сайту');
        return null;
      }

      console.log('✅ WholesaleAnalysisService: Успешно подключен к оптовому сайту');
      return service;
      
    } catch (error) {
      console.error('❌ WholesaleAnalysisService: Ошибка создания сервиса:', error);
      return null;
    }
  }

  /**
   * Тестирует подключение к оптовому сайту
   */
  async testConnection(): Promise<boolean> {
    try {
      console.log('🔗 Тестируем подключение к оптовому сайту...');
      
      const testResult = await this.puppeteerService.performFullSync(this.credentials, { limit: 1 });
      return testResult.success;
      
    } catch (error) {
      console.error('❌ Ошибка тестирования подключения:', error);
      return false;
    }
  }

  /**
   * Поиск товаров по ключевым словам
   */
  async searchProducts(searchQuery: string, limit: number = 20): Promise<ProductInfo[]> {
    try {
      console.log(`🔍 WholesaleAnalysisService: Поиск товаров по запросу "${searchQuery}"`);
      
      // Используем Puppeteer для поиска товаров
      const searchResults = await this.performProductSearch(searchQuery, limit);
      
      console.log(`✅ Найдено ${searchResults.length} товаров по запросу "${searchQuery}"`);
      return searchResults;
      
    } catch (error) {
      console.error(`❌ Ошибка поиска товаров:`, error);
      return [];
    }
  }

  /**
   * Получение товаров по категории
   */
  async getProductsByCategory(categoryName: string, limit: number = 20): Promise<CategoryInfo> {
    try {
      console.log(`📂 WholesaleAnalysisService: Анализ категории "${categoryName}"`);
      
      const categoryProducts = await this.analyzeCategoryProducts(categoryName, limit);
      
      console.log(`✅ Найдено ${categoryProducts.products.length} товаров в категории "${categoryName}"`);
      return categoryProducts;
      
    } catch (error) {
      console.error(`❌ Ошибка анализа категории:`, error);
      return {
        name: categoryName,
        productCount: 0,
        products: []
      };
    }
  }

  /**
   * Анализ товаров для конкретного клиента
   */
  async analyzeProductsForClient(clientInfo: any): Promise<WholesaleAnalysisResult> {
    try {
      console.log(`🎯 Анализируем товары для клиента: ${clientInfo.companyName}`);
      
      // Определяем ключевые слова на основе информации о клиенте
      const keywords = this.extractKeywordsFromClient(clientInfo);
      
      // Ищем подходящие товары
      const recommendedProducts = await this.findRecommendedProducts(keywords);
      
      // Анализируем категории
      const categories = await this.analyzeRelevantCategories(keywords);
      
      // Вычисляем диапазон цен
      const priceRange = this.calculatePriceRange(recommendedProducts);
      
      const result: WholesaleAnalysisResult = {
        totalProducts: recommendedProducts.length,
        categories,
        recommendedProducts,
        priceRange,
        analysisDate: new Date()
      };
      
      console.log(`✅ Анализ завершен для клиента ${clientInfo.companyName}: найдено ${recommendedProducts.length} подходящих товаров`);
      return result;
      
    } catch (error) {
      console.error(`❌ Ошибка анализа товаров для клиента:`, error);
      return {
        totalProducts: 0,
        categories: [],
        recommendedProducts: [],
        priceRange: { min: 0, max: 0, average: 0 },
        analysisDate: new Date()
      };
    }
  }

  /**
   * Получение актуальных остатков товаров
   */
  async checkProductAvailability(productIds: string[]): Promise<Map<string, number>> {
    try {
      console.log(`📊 Проверяем остатки для ${productIds.length} товаров`);
      
      const availability = new Map<string, number>();
      
      // В реальной реализации здесь будет запрос к сайту через Puppeteer
      // Пока возвращаем заглушку
      for (const productId of productIds) {
        availability.set(productId, Math.floor(Math.random() * 100) + 1);
      }
      
      console.log(`✅ Получены остатки для ${availability.size} товаров`);
      return availability;
      
    } catch (error) {
      console.error('❌ Ошибка проверки остатков:', error);
      return new Map();
    }
  }

  /**
   * Получение популярных/хитовых товаров
   */
  async getPopularProducts(limit: number = 10): Promise<ProductInfo[]> {
    try {
      console.log(`⭐ Получаем топ-${limit} популярных товаров`);
      
      // В реальной реализации здесь будет парсинг раздела "Хиты продаж"
      const popularProducts = await this.parsePopularProducts(limit);
      
      console.log(`✅ Найдено ${popularProducts.length} популярных товаров`);
      return popularProducts;
      
    } catch (error) {
      console.error('❌ Ошибка получения популярных товаров:', error);
      return [];
    }
  }

  // === PRIVATE МЕТОДЫ ===

  /**
   * Выполняет поиск товаров через Puppeteer
   */
  private async performProductSearch(query: string, limit: number): Promise<ProductInfo[]> {
    // Здесь будет реализация через существующий WholesitePuppeteerService
    // Пока возвращаем заглушки для демонстрации
    return [
      {
        name: `Товар по запросу "${query}" #1`,
        price: '1250 ₽',
        availability: 'В наличии',
        category: 'Основные товары',
        description: `Описание товара по запросу ${query}`,
        stockQuantity: 45
      },
      {
        name: `Товар по запросу "${query}" #2`,
        price: '890 ₽',
        availability: 'В наличии',
        category: 'Дополнительные товары',
        stockQuantity: 12
      }
    ].slice(0, limit);
  }

  /**
   * Анализирует товары в определенной категории
   */
  private async analyzeCategoryProducts(categoryName: string, limit: number): Promise<CategoryInfo> {
    // Заглушка для демонстрации структуры
    return {
      name: categoryName,
      productCount: 25,
      products: [
        {
          name: `${categoryName} - товар 1`,
          price: '1150 ₽',
          availability: 'В наличии',
          category: categoryName,
          stockQuantity: 33
        },
        {
          name: `${categoryName} - товар 2`,
          price: '750 ₽',
          availability: 'Мало в наличии',
          category: categoryName,
          stockQuantity: 7
        }
      ].slice(0, limit)
    };
  }

  /**
   * Извлекает ключевые слова из информации о клиенте
   */
  private extractKeywordsFromClient(clientInfo: any): string[] {
    const keywords: string[] = [];
    
    // Анализируем название компании
    if (clientInfo.companyName) {
      const companyWords = clientInfo.companyName.toLowerCase().split(/[\s\-_]+/);
      keywords.push(...companyWords);
    }
    
    // Анализируем сферу деятельности (если есть)
    if (clientInfo.industry) {
      keywords.push(clientInfo.industry.toLowerCase());
    }
    
    // Добавляем общие ключевые слова для оптовых клиентов
    keywords.push('оптом', 'оптовая', 'большой объем');
    
    return keywords.filter(word => word.length > 2); // Убираем слишком короткие слова
  }

  /**
   * Ищет рекомендуемые товары на основе ключевых слов
   */
  private async findRecommendedProducts(keywords: string[]): Promise<ProductInfo[]> {
    const allProducts: ProductInfo[] = [];
    
    // Ищем товары по каждому ключевому слову
    for (const keyword of keywords.slice(0, 3)) { // Ограничиваем 3 ключевыми словами
      const products = await this.searchProducts(keyword, 5);
      allProducts.push(...products);
    }
    
    // Удаляем дубликаты и сортируем по наличию
    const uniqueProducts = allProducts.filter((product, index, self) => 
      index === self.findIndex(p => p.name === product.name)
    );
    
    return uniqueProducts.sort((a, b) => {
      // Сортируем: сначала в наличии, потом по цене
      if (a.availability === 'В наличии' && b.availability !== 'В наличии') return -1;
      if (a.availability !== 'В наличии' && b.availability === 'В наличии') return 1;
      
      const priceA = parseFloat(a.price.replace(/[^\d.]/g, ''));
      const priceB = parseFloat(b.price.replace(/[^\d.]/g, ''));
      return priceA - priceB;
    }).slice(0, 10); // Топ-10 рекомендаций
  }

  /**
   * Анализирует релевантные категории
   */
  private async analyzeRelevantCategories(keywords: string[]): Promise<CategoryInfo[]> {
    const categories: CategoryInfo[] = [];
    
    // Определяем подходящие категории на основе ключевых слов
    const potentialCategories = ['Одежда', 'Аксессуары', 'Обувь', 'Сумки', 'Украшения'];
    
    for (const category of potentialCategories.slice(0, 3)) {
      const categoryInfo = await this.getProductsByCategory(category, 5);
      if (categoryInfo.products.length > 0) {
        categories.push(categoryInfo);
      }
    }
    
    return categories;
  }

  /**
   * Вычисляет диапазон цен товаров
   */
  private calculatePriceRange(products: ProductInfo[]): { min: number; max: number; average: number } {
    if (products.length === 0) {
      return { min: 0, max: 0, average: 0 };
    }
    
    const prices = products
      .map(p => parseFloat(p.price.replace(/[^\d.]/g, '')))
      .filter(price => !isNaN(price));
    
    if (prices.length === 0) {
      return { min: 0, max: 0, average: 0 };
    }
    
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const average = prices.reduce((sum, price) => sum + price, 0) / prices.length;
    
    return {
      min: Math.round(min),
      max: Math.round(max),
      average: Math.round(average)
    };
  }

  /**
   * Парсит популярные товары
   */
  private async parsePopularProducts(limit: number): Promise<ProductInfo[]> {
    // Заглушка для демонстрации
    return [
      {
        name: 'ХИТ: Стильная футболка унисекс',
        price: '890 ₽',
        availability: 'В наличии',
        category: 'Хиты продаж',
        description: 'Самый популярный товар месяца',
        stockQuantity: 156
      },
      {
        name: 'ХИТ: Молодежная кепка',
        price: '650 ₽',
        availability: 'В наличии',
        category: 'Хиты продаж',
        stockQuantity: 89
      }
    ].slice(0, limit);
  }
}

// Экспортируем типы для использования в других файлах
export type { ProductInfo, CategoryInfo, WholesaleAnalysisResult };