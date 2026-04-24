import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// 商品规格
interface GoodsSpec {
  name: string
  price: number
  originalPrice: number
}

// 商品
interface Goods {
  id: number
  name: string
  categoryId: number
  image: string
  price: number
  originalPrice: number
  description: string
  specs: GoodsSpec[]
  sweetnessOptions: string[]
  isHot: boolean
  isNew: boolean
  sales: number
}

// 分类
interface Category {
  id: number
  name: string
  icon: string
}

export const useGoodsStore = defineStore('goods', () => {
  // 分类数据
  const categories = ref<Category[]>([
    { id: 1, name: '推荐', icon: '🔥' },
    { id: 2, name: '拿铁', icon: '☕' },
    { id: 3, name: '美式', icon: '☕' },
    { id: 4, name: '卡布奇诺', icon: '☕' },
    { id: 5, name: '摩卡', icon: '☕' },
    { id: 6, name: '甜点', icon: '🍰' },
    { id: 7, name: '小吃', icon: '🍪' }
  ])

  // 商品数据
  const goodsList = ref<Goods[]>([
    // 推荐
    {
      id: 1,
      name: '招牌拿铁',
      categoryId: 1,
      image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fresh%20latte%20coffee%20with%20foam%20art%20in%20ceramic%20cup&image_size=square_hd',
      price: 28,
      originalPrice: 35,
      description: '经典拿铁，口感丝滑，奶香浓郁',
      specs: [
        { name: '中杯', price: 28, originalPrice: 35 },
        { name: '大杯', price: 35, originalPrice: 42 }
      ],
      sweetnessOptions: ['无糖', '少糖', '半糖', '多糖', '全糖'],
      isHot: true,
      isNew: false,
      sales: 1568
    },
    {
      id: 2,
      name: '冰美式',
      categoryId: 1,
      image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=iced%20americano%20coffee%20in%20tall%20glass%20with%20ice%20cubes&image_size=square_hd',
      price: 22,
      originalPrice: 28,
      description: '清爽提神，经典美式',
      specs: [
        { name: '中杯', price: 22, originalPrice: 28 },
        { name: '大杯', price: 28, originalPrice: 35 }
      ],
      sweetnessOptions: ['无糖', '少糖', '半糖'],
      isHot: true,
      isNew: true,
      sales: 1234
    },
    {
      id: 3,
      name: '提拉米苏',
      categoryId: 1,
      image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=tiramisu%20dessert%20on%20white%20plate%20with%20cocoa%20powder&image_size=square_hd',
      price: 38,
      originalPrice: 48,
      description: '经典意式甜点，层次丰富',
      specs: [
        { name: '单人份', price: 38, originalPrice: 48 }
      ],
      sweetnessOptions: ['标准'],
      isHot: false,
      isNew: true,
      sales: 876
    },
    // 拿铁
    {
      id: 4,
      name: '香草拿铁',
      categoryId: 2,
      image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=vanilla%20latte%20coffee%20with%20whipped%20cream&image_size=square_hd',
      price: 32,
      originalPrice: 40,
      description: '香甜的香草风味，入口顺滑',
      specs: [
        { name: '中杯', price: 32, originalPrice: 40 },
        { name: '大杯', price: 38, originalPrice: 48 }
      ],
      sweetnessOptions: ['无糖', '少糖', '半糖', '多糖', '全糖'],
      isHot: true,
      isNew: false,
      sales: 987
    },
    {
      id: 5,
      name: '焦糖拿铁',
      categoryId: 2,
      image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=caramel%20latte%20coffee%20with%20caramel%20drizzle&image_size=square_hd',
      price: 35,
      originalPrice: 42,
      description: '浓郁的焦糖香气，甜而不腻',
      specs: [
        { name: '中杯', price: 35, originalPrice: 42 },
        { name: '大杯', price: 42, originalPrice: 50 }
      ],
      sweetnessOptions: ['无糖', '少糖', '半糖', '多糖', '全糖'],
      isHot: true,
      isNew: false,
      sales: 876
    },
    // 美式
    {
      id: 6,
      name: '热美式',
      categoryId: 3,
      image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hot%20americano%20coffee%20in%20paper%20cup%20with%20steam&image_size=square_hd',
      price: 20,
      originalPrice: 25,
      description: '醇厚浓郁，经典热美式',
      specs: [
        { name: '中杯', price: 20, originalPrice: 25 },
        { name: '大杯', price: 25, originalPrice: 32 }
      ],
      sweetnessOptions: ['无糖', '少糖', '半糖'],
      isHot: false,
      isNew: false,
      sales: 765
    },
    // 卡布奇诺
    {
      id: 7,
      name: '经典卡布奇诺',
      categoryId: 4,
      image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cappuccino%20coffee%20with%20latte%20art%20foam&image_size=square_hd',
      price: 30,
      originalPrice: 38,
      description: '丰富奶泡，口感层次分明',
      specs: [
        { name: '中杯', price: 30, originalPrice: 38 },
        { name: '大杯', price: 38, originalPrice: 46 }
      ],
      sweetnessOptions: ['无糖', '少糖', '半糖', '多糖', '全糖'],
      isHot: true,
      isNew: false,
      sales: 654
    },
    // 摩卡
    {
      id: 8,
      name: '巧克力摩卡',
      categoryId: 5,
      image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=mocha%20coffee%20with%20chocolate%20syrup%20and%20whipped%20cream&image_size=square_hd',
      price: 38,
      originalPrice: 45,
      description: '巧克力与咖啡的完美结合',
      specs: [
        { name: '中杯', price: 38, originalPrice: 45 },
        { name: '大杯', price: 45, originalPrice: 55 }
      ],
      sweetnessOptions: ['无糖', '少糖', '半糖', '多糖', '全糖'],
      isHot: true,
      isNew: true,
      sales: 543
    },
    // 甜点
    {
      id: 9,
      name: '芝士蛋糕',
      categoryId: 6,
      image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cheesecake%20slice%20with%20berries%20on%20white%20plate&image_size=square_hd',
      price: 35,
      originalPrice: 42,
      description: '浓郁芝士，入口即化',
      specs: [
        { name: '单人份', price: 35, originalPrice: 42 }
      ],
      sweetnessOptions: ['标准'],
      isHot: false,
      isNew: false,
      sales: 432
    },
    {
      id: 10,
      name: '抹茶慕斯',
      categoryId: 6,
      image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=matcha%20mousse%20green%20tea%20dessert%20elegant%20presentation&image_size=square_hd',
      price: 32,
      originalPrice: 38,
      description: '清新抹茶，细腻慕斯',
      specs: [
        { name: '单人份', price: 32, originalPrice: 38 }
      ],
      sweetnessOptions: ['标准'],
      isHot: false,
      isNew: true,
      sales: 321
    },
    // 小吃
    {
      id: 11,
      name: '曲奇饼干',
      categoryId: 7,
      image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chocolate%20chip%20cookies%20freshly%20baked%20golden%20brown&image_size=square_hd',
      price: 18,
      originalPrice: 22,
      description: '香脆可口，经典曲奇',
      specs: [
        { name: '小份(6块)', price: 18, originalPrice: 22 },
        { name: '大份(12块)', price: 32, originalPrice: 40 }
      ],
      sweetnessOptions: ['标准'],
      isHot: false,
      isNew: false,
      sales: 567
    },
    {
      id: 12,
      name: '提拉米苏华夫',
      categoryId: 7,
      image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=waffle%20with%20tiramisu%20flavor%20topped%20with%20ice%20cream&image_size=square_hd',
      price: 35,
      originalPrice: 42,
      description: '酥脆华夫，提拉米苏风味',
      specs: [
        { name: '单人份', price: 35, originalPrice: 42 }
      ],
      sweetnessOptions: ['标准'],
      isHot: false,
      isNew: true,
      sales: 234
    }
  ])

  // 当前选中的分类
  const currentCategoryId = ref<number>(1)

  // 计算属性
  const currentCategory = computed(() => {
    return categories.value.find(c => c.id === currentCategoryId.value) || categories.value[0]
  })

  const currentGoodsList = computed(() => {
    // 如果是推荐分类，显示热门商品
    if (currentCategoryId.value === 1) {
      return goodsList.value.filter(g => g.isHot).sort((a, b) => b.sales - a.sales)
    }
    return goodsList.value.filter(g => g.categoryId === currentCategoryId.value)
  })

  // 方法
  const setCurrentCategory = (id: number) => {
    currentCategoryId.value = id
  }

  const getGoodsById = (id: number) => {
    return goodsList.value.find(g => g.id === id)
  }

  const getRecommendGoods = () => {
    return goodsList.value.filter(g => g.isHot).slice(0, 5)
  }

  const getNewGoods = () => {
    return goodsList.value.filter(g => g.isNew).slice(0, 5)
  }

  return {
    categories,
    goodsList,
    currentCategoryId,
    currentCategory,
    currentGoodsList,
    setCurrentCategory,
    getGoodsById,
    getRecommendGoods,
    getNewGoods
  }
})
