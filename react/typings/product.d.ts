interface Product {
  productClusters: any
  categoryTree: any
  productName: string
  productId: string
  description: string
  linkText: string
  link: string
  productReference: string
  properties: ProductVariation[]
  specificationGroups: SpecificationGroup[]
  items: ProductItem[]
  skuSpecifications: SkuSpecification[] | null
  brand?: string
  categories?: string[]
}

interface CategoryTree {
  id: number
  name: string
  href: string
}

interface ProductCluster {
  id: string
  name: string
}

interface SkuSpecification {
  field: SkuSpecificationField
  values: SkuSpecificationField[]
}

interface SkuSpecificationField {
  name: string
  originalName: string
}

interface ProductItem {
  itemId: string
  name: string
  nameComplete: string
  complementName: string
  ean: string
  referenceId: ReferenceId[]
  measurementUnit: string
  unitMultiplier: number
  images: Image[]
  imageUrls?: ImageUrls
  videos: any[]
  sellers: Seller[]
  variations: ProductVariation[]
  kitItems: any[]
  attachments: any[]
  estimatedDateArrival?: any
}

interface Seller {
  sellerId: string
  sellerName: string
  addToCartLink: string
  sellerDefault: boolean
  commertialOffer: CommertialOffer
}

interface CommertialOffer {
  discountHighlights: any[]
  teasers: any[]
  Price: number
  ListPrice: number
  spotPrice: number
  PriceWithoutDiscount: number
  RewardValue: number
  PriceValidUntil: string
  AvailableQuantity: number
  Tax: number
  taxPercentage: number
  CacheVersionUsedToCallCheckout: string
  Installments: Installment[]
}

interface Installment {
  Value: number
  InterestRate: number
  TotalValuePlusInterestRate: number
  NumberOfInstallments: number
  Name: string
}

interface Image {
  imageId: string
  imageLabel: string
  imageTag: string
  imageUrl: string
  imageText: string
}

interface ImageUrls {
  at1x: string
  at2x: string
  at3x: string
}

interface ReferenceId {
  Key: string
  Value: string
}

interface SpecificationGroup {
  values: any
  name: string
  originalName: string
  specifications: Specification[]
}

interface Specification {
  name: string
  originalName: string
  values: string[]
}

interface ProductVariation {
  name: string
  values: string[]
}

interface SummaryProduct extends Omit<Partial<Product>, 'items'> {
  imageUrl?: string
  price?: number
  oldPrice?: number
}
