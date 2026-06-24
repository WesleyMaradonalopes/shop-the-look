import React, { useEffect, useState, useRef } from 'react'
import { Spinner } from 'vtex.styleguide'
import { useOrderItems } from 'vtex.order-items/OrderItems'
import { useCssHandles } from 'vtex.css-handles'
import { usePixel } from 'vtex.pixel-manager/PixelContext'

import ArrowLeftIAicon from './IconsShopLook/ArrowLeftIAicon'
import ArrowRightIAicon from './IconsShopLook/ArrowRightIAicon'

export const SIZE_ORDER = [ 'PP', 'P', 'M', 'G', 'GG', 'EG', 'EXG', 'EXGG', 'SG', 'XGG', 'XP', '4', '6', '8', '10', '30', '31', '32', '33', '34', '35', '36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46', '47', '48', '49', '50', '52', '54', '56', '127V', '220V', 'TU', 'UN', 'UNICO', 'M= 33 AO 38', 'G= 39 AO 43', ]

interface ProductCardProps {
  productId: string
  onClose?: () => void
}

interface SkuImage {
  imageUrl: string
  imageLabel: string | null
}

interface SkuItem {
  itemId: string
  name: string
  nameComplete?: string
  images: SkuImage[]
  sellers: Array<{
    sellerId: string
    commertialOffer: {
      Price: number
      ListPrice: number
      AvailableQuantity: number
      IsAvailable: boolean
    }
  }>
}

interface FullProductData {
  productId: string
  productName: string
  brand: string
  linkText: string
  items: SkuItem[]
}

const CSS_HANDLES = [
  'productCardContainer',
  'productCardCloseBtn',
  'productCardSliderWrapper',
  'productCardSliderTrack',
  'productCardSlide',
  'productCardImage',
  'productCardSliderBtn',
  'productCardSliderBtnPrev',
  'productCardSliderBtnNext',
  'productCardName',
  'productCardPriceContainer',
  'productCardListPrice',
  'productCardBestPrice',
  'productCardSkuContainer',
  'productCardSkuLabel',
  'productCardSkuList',
  'productCardSkuBtn',
  'productCardSkuBtnActive',
  'productCardSkuBtnDisabled',
  'productCardBuyBtn',
  'productCardBuyBtnActive',
  'productCardBuyBtnDisabled',
  'productCardDotsContainer',
  'productCardDot',
  'productCardContainerImage',
  'productCardContainerInfo'
] as const

export const ProductCard: React.FC<ProductCardProps> = ({ productId, onClose }) => {
  const { addItems } = useOrderItems()
  const { push } = usePixel()
  const handles = useCssHandles(CSS_HANDLES)
  const sliderTrackRef = useRef<HTMLDivElement>(null)

  const [product, setProduct] = useState<FullProductData | null>(null)
  const [selectedSku, setSelectedSku] = useState<SkuItem | null>(null)
  const [userSelectedSku, setUserSelectedSku] = useState<boolean>(false)
  const [showSizeWarning, setShowSizeWarning] = useState<boolean>(false)
  const [currentImageIndex, setCurrentImageIndex] = useState<number>(0)

  const [loading, setLoading] = useState<boolean>(true)
  const [addingToCart, setAddingToCart] = useState<boolean>(false)
  const [error, setError] = useState<boolean>(false)

  useEffect(() => {
    if (!productId) {
      setLoading(false)
      return
    }

    setLoading(true)
    setError(false)

    fetch(`/api/catalog_system/pub/products/search?fq=productId:${productId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data && data.length > 0) {
          const item = data[0]
          setProduct(item)

          const firstAvailable = item.items?.find(
            (sku: SkuItem) => sku.sellers?.[0]?.commertialOffer?.AvailableQuantity > 0
          )
          setSelectedSku(firstAvailable || item.items?.[0] || null)
        } else {
          setError(true)
        }
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [productId])

  if (loading) {
    return (
      <div className={`${handles.productCardContainer || ''} justify-center items-center`}>
        <Spinner size={20} />
      </div>
    )
  }

  if (error || !product || !selectedSku) return null

  const offer = selectedSku.sellers?.[0]?.commertialOffer
  const price = offer?.Price || 0
  const isAvailable = (offer?.AvailableQuantity || 0) > 0
  const images = selectedSku.images || []

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
  }

  const scrollToSlide = (index: number) => {
    if (!sliderTrackRef.current) return
    const width = sliderTrackRef.current.clientWidth
    sliderTrackRef.current.scrollTo({
      left: width * index,
      behavior: 'smooth'
    })
    setCurrentImageIndex(index)
  }

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (currentImageIndex < images.length - 1) {
      scrollToSlide(currentImageIndex + 1)
    }
  }

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (currentImageIndex > 0) {
      scrollToSlide(currentImageIndex - 1)
    }
  }

  const handleScrollDetection = () => {
    if (!sliderTrackRef.current) return
    const { scrollLeft, clientWidth } = sliderTrackRef.current
    const newIndex = Math.round(scrollLeft / clientWidth)
    if (newIndex !== currentImageIndex && newIndex >= 0 && newIndex < images.length) {
      setCurrentImageIndex(newIndex)
    }
  }

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation()

    if (!userSelectedSku) {
      setShowSizeWarning(true)

      return
    }

    if (!selectedSku || !isAvailable || addingToCart) {
      return
    }

    const sellerInfo = selectedSku.sellers?.[0]

    const cartItems = [
      {
        additionalInfo: {
          brandName: product.brand || '',
          __typename: 'ItemAdditionalInfo',
        },
        availability: sellerInfo?.commertialOffer?.AvailableQuantity > 0,
        id: selectedSku.itemId,
        imageUrls: {
          at1x: selectedSku.images?.[0]?.imageUrl || '',
          __typename: 'ImageUrls',
        },
        listPrice: sellerInfo?.commertialOffer?.ListPrice || price,
        name: selectedSku.nameComplete || product.productName,
        price: price,
        productId: product.productId,
        quantity: 1,
        seller: sellerInfo?.sellerId || '1',
        sellingPrice: price,
        skuName: selectedSku.name || '',
        __typename: 'Item',
      },
    ]

    try {
      setAddingToCart(true)
      await addItems(cartItems)
      window.postMessage({ event: 'orderFormUpdated' }, window.origin)
      push({
        id: 'add-to-cart-button',
        event: 'addToCart',
        items: cartItems,
      })
    } catch (err) {
      console.error('Erro ao adicionar item ao carrinho:', err)
    } finally {
      setAddingToCart(false)
    }
  }

  // Função helper estável para ordenação dos SKUs com base na sua matriz de pesos
  const sortedItems = [...(product.items || [])].sort((aSku, bSku) => {
    const cleanA = aSku.name.trim().toUpperCase()
    const cleanB = bSku.name.trim().toUpperCase()

    const indexA = SIZE_ORDER.indexOf(cleanA)
    const indexB = SIZE_ORDER.indexOf(cleanB)

    // Se o tamanho não existir na lista, joga para o final da fila
    const weightA = indexA === -1 ? 999 : indexA
    const weightB = indexB === -1 ? 999 : indexB

    return weightA - weightB
  })

  return (
    <div className={`${handles.productCardContainer || ''}`} onClick={(e) => e.stopPropagation()}>

      {onClose && (
        <button
          className={`${handles.productCardCloseBtn || ''}`}
          onClick={(e) => {
            e.stopPropagation()
            onClose()
          }}
        >
          ✕
        </button>
      )}

      <div className={`${handles.productCardContainerImage}`}>
        {images.length > 0 && (
          <div className={`${handles.productCardSliderWrapper || ''}`}>
            <div
              ref={sliderTrackRef}
              className={`${handles.productCardSliderTrack || ''}`}
              onScroll={handleScrollDetection}
            >
              {images.map((img, idx) => (
                <div key={idx} className={`${handles.productCardSlide || ''}`}>
                  <img src={img.imageUrl} alt={product.productName} className={`${handles.productCardImage || ''}`} />
                </div>
              ))}
            </div>

            {images.length > 1 && (
              <>
                <button
                  onClick={handlePrevImage}
                  disabled={currentImageIndex === 0}
                  className={`${handles.productCardSliderBtn || ''} ${handles.productCardSliderBtnPrev || ''}`}
                >
                  <ArrowLeftIAicon width={20} height={20} />
                </button>
                <button
                  onClick={handleNextImage}
                  disabled={currentImageIndex === images.length - 1}
                  className={`${handles.productCardSliderBtn || ''} ${handles.productCardSliderBtnNext || ''}`}
                >
                  <ArrowRightIAicon width={20} height={20} />
                </button>

                <div className={`${handles.productCardDotsContainer || ''}`}>
                  {images.map((_, idx) => (
                    <div
                      key={idx}
                      className={`${handles.productCardDot || ''}`}
                      style={{ backgroundColor: idx === currentImageIndex ? '#000000' : '#fff' }}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <div className={`${handles.productCardContainerInfo}`}>
        <p className={`${handles.productCardName || ''}`} onClick={() => window.location.href = `/${product.linkText}/p`}>
          {product.productName}
        </p>

        <div className={`${handles.productCardPriceContainer || ''}`}>
          {offer?.ListPrice && offer.ListPrice > price && (
            <span className={`${handles.productCardListPrice || ''}`}>{formatCurrency(offer.ListPrice)}</span>
          )}
          <span className={`${handles.productCardBestPrice || ''}`}>
            {price > 0 ? formatCurrency(price) : 'Preço indisponível'}
          </span>
        </div>

        <div className={`${handles.productCardSkuContainer || ''}`}>
          <div className={`${handles.productCardSkuList || ''}`}>
            {sortedItems.map((sku) => {
              const skuAvailable = (sku.sellers?.[0]?.commertialOffer?.AvailableQuantity || 0) > 0
              const isSelected = userSelectedSku && selectedSku?.itemId === sku.itemId

              return (
                <button
                  key={sku.itemId}
                  disabled={!skuAvailable}
                  onClick={(e) => {
                    e.stopPropagation()

                    setSelectedSku(sku)
                    setUserSelectedSku(true)
                    setShowSizeWarning(false)
                  }}
                  className={`${handles.productCardSkuBtn || ''} ${
                    isSelected
                      ? handles.productCardSkuBtnActive || ''
                      : !skuAvailable
                        ? handles.productCardSkuBtnDisabled || ''
                        : ''
                  }`}
                >
                  {sku.name}
                </button>
              )
            })}
          </div>
        </div>

        {showSizeWarning && (
          <div
            style={{
              color: '#d0021b',
              fontSize: '0.625rem',
              marginTop: '0px',
            }}
          >
            Selecione um tamanho.
          </div>
        )}

        <button
          disabled={!isAvailable || addingToCart}
          onClick={handleAddToCart}
          className={`${handles.productCardBuyBtn || ''} ${
            isAvailable && !addingToCart
              ? handles.productCardBuyBtnActive || ''
              : handles.productCardBuyBtnDisabled || ''
          }`}
        >
          {addingToCart ? ( <Spinner size={12} /> ) : isAvailable ? (   'Adicionar à sacola' ) : (   'Esgotado' )}
        </button>
      </div>
    </div>
  )
}
