interface BuyTogetherProviderProps {
  title?: string
  subtitle?: string
  addCartText?: string
  buyBoxText?: string
}

interface BuyTogetherContextProps extends BuyTogetherProviderProps {
  productRecommendations: Product[]
  mainProduct: Product
  addedProducts: Product
  dispatchChangeProduct: (product: Product) => void
}

interface BuySkuSelectedContextProps {
  productSkusSelected: CartSkuProps[]
  mainSelectedSku: CartSkuProps | CartSkuProps[]
  selectedComplementSku: CartSkuProps | CartSkuProps[]
  showErrorMessageMain: boolean
  showErrorMessageComplement: boolean
  setMainSelectedSku: React.Dispatch<React.SetStateAction<CartSkuProps | CartSkuProps[]>>
  setSelectedComplementSku: React.Dispatch<React.SetStateAction<CartSkuProps | CartSkuProps[]>>
  setShowErrorMessageMain: React.Dispatch<React.SetStateAction<boolean>>
  setShowErrorMessageComplement: React.Dispatch<React.SetStateAction<boolean>>
}

interface BuyTogetherResponse {
  productRecommendations: Product[]
}

interface BuyTogetherVars {
  identifier: Identifier
  type: string
  filter?: string
}

interface TesteVars {
  identifier: Identifier
}

interface Identifier {
  field: string
  value: string
}

interface IBuyTogetherMainProduct {
  isMainProduct?: boolean
  product: Product
}

interface CartSkuProps {
  isKitLook: boolean
  productId: string
  id: string
  variation: string
  quantity: number
  seller: string
  price: number
  variationName: string
  category: string | string[]
  productName: string
  brand: string
  productRefId: string
}
