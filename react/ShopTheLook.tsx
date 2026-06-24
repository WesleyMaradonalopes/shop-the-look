import React, { useState, useRef, useEffect } from 'react'
import { useCssHandles } from 'vtex.css-handles'
import { useDevice } from 'vtex.device-detector'
import { ProductCard } from './components/ProductCard'

import './ShopTheLook.css'

const CSS_HANDLES = [
  'container',
  'imageWrapper',
  'backgroundImage',
  'pinContainer',
  'pinButton',
  'pinButtonCircle',
  'pinButtonCloseText',
  'pinPulse',
  'popoverContainer',
  'bannerLinkButton' // Handle para os botões de link
] as const

interface PinProduct {
  productId: string
  topPosition: number
  leftPosition: number
}

interface ShopTheLookProps {
  // Configurações Desktop
  desktopEnabled: boolean
  desktopImageSrc: string
  desktopImageAlt?: string
  desktopMaxWidth?: string
  desktopMaxHeight?: string
  desktopMarginTop?: string
  desktopMarginBottom?: string
  desktopPaddingSides?: string
  desktopProducts: PinProduct[]

  // NOVO: Botão Exclusivo do Desktop
  desktopButtonEnabled: boolean
  desktopButtonText?: string
  desktopButtonUrl?: string
  desktopButtonBgColor?: string
  desktopButtonTextColor?: string
  desktopButtonTop?: number
  desktopButtonLeft?: number

  // Configurações Mobile
  mobileEnabled: boolean
  mobileImageSrc: string
  mobileImageAlt?: string
  mobileMaxWidth?: string
  mobileMaxHeight?: string
  mobileMarginTop?: string
  mobileMarginBottom?: string
  mobilePaddingSides?: string
  mobileProducts: PinProduct[]

  // NOVO: Botão Exclusivo do Mobile
  mobileButtonEnabled: boolean
  mobileButtonText?: string
  mobileButtonUrl?: string
  mobileButtonBgColor?: string
  mobileButtonTextColor?: string
  mobileButtonTop?: number
  mobileButtonLeft?: number
}

const MobilePopover = ({
  children,
  isMobile,
}: {
  children: React.ReactNode
  isMobile: boolean
}) => {
  const popoverRef = useRef<HTMLDivElement>(null)
  const [offsetPx, setOffsetPx] = useState(0)

  useEffect(() => {
    if (!isMobile || !popoverRef.current) return

    requestAnimationFrame(() => {
      if (!popoverRef.current) return

      const imageWrapper = popoverRef.current.closest('.relative')
      if (!imageWrapper) return

      const rect = popoverRef.current.getBoundingClientRect()
      const wrapperRect = imageWrapper.getBoundingClientRect()

      const margin = 10

      let correction = 0

      if (rect.left < wrapperRect.left + margin) {
        correction = (wrapperRect.left + margin) - rect.left
      }
      else if (rect.right > wrapperRect.right - margin) {
        correction = (wrapperRect.right - margin) - rect.right
      }

      setOffsetPx(correction)
    })
  }, [isMobile, children])

  return (
    <div
      ref={popoverRef}
      className="popoverContainer"
      style={
        isMobile
          ? {
              position: 'absolute',
              bottom: '100%',
              left: '50%',
              transform: `translateX(calc(-50% + ${offsetPx}px))`,
            }
          : {
              position: 'absolute',
              bottom: '42px',
              left: '50%',
              transform: 'translateX(-50%)',
            }
      }
    >
      {children}
    </div>
  )
}

const ShopTheLook: StorefrontFunctionComponent<ShopTheLookProps> = (props) => {
  const { isMobile } = useDevice()
  const handles = useCssHandles(CSS_HANDLES)
  const [activePin, setActivePin] = useState<number | null>(null)

  const isEnabled = isMobile ? props.mobileEnabled : props.desktopEnabled
  if (isEnabled === false) return null

  const imageSrc = isMobile ? props.mobileImageSrc : props.desktopImageSrc
  const imageAlt = isMobile ? (props.mobileImageAlt || 'Shop the Look Mobile') : (props.desktopImageAlt || 'Shop the Look Desktop')
  const products = isMobile ? (props.mobileProducts || []) : (props.desktopProducts || [])

  const maxWidth = isMobile ? (props.mobileMaxWidth || '100%') : (props.desktopMaxWidth || '100%')
  const maxHeight = isMobile ? (props.mobileMaxHeight || 'none') : (props.desktopMaxHeight || 'none')

  const marginTop = isMobile ? (props.mobileMarginTop || '0px') : (props.desktopMarginTop || '0px')
  const marginBottom = isMobile ? (props.mobileMarginBottom || '0px') : (props.desktopMarginBottom || '0px')
  const paddingSides = isMobile ? (props.mobilePaddingSides || '0px') : (props.desktopPaddingSides || '0px')

  if (!imageSrc) return null

  const handlePinClick = (index: number) => {
    setActivePin(activePin === index ? null : index)
  }

  // Definições isoladas do botão com base no dispositivo ativo
  const isButtonEnabled = isMobile ? props.mobileButtonEnabled : props.desktopButtonEnabled
  const buttonUrl = isMobile ? props.mobileButtonUrl : props.desktopButtonUrl
  const buttonText = isMobile ? (props.mobileButtonText || 'Ver produtos') : (props.desktopButtonText || 'Ver look completo')
  const buttonBgColor = isMobile ? (props.mobileButtonBgColor || '#000000') : (props.desktopButtonBgColor || '#000000')
  const buttonTextColor = isMobile ? (props.mobileButtonTextColor || '#ffffff') : (props.desktopButtonTextColor || '#ffffff')
  const buttonTop = isMobile ? (props.mobileButtonTop ?? 85) : (props.desktopButtonTop ?? 80)
  const buttonLeft = isMobile ? (props.mobileButtonLeft ?? 50) : (props.desktopButtonLeft ?? 50)

  return (
    <div
      className={`${handles.container || ''} w-100`}
      style={{
        maxWidth: maxWidth,
        marginTop: marginTop,
        marginBottom: marginBottom,
        paddingLeft: paddingSides,
        paddingRight: paddingSides,
        marginRight: 'auto',
        marginLeft: 'auto',
        boxSizing: 'border-box'
      }}
    >
      <div className={`${handles.imageWrapper || ''} relative w-100`}>
        <img
          src={imageSrc}
          alt={imageAlt}
          className={`${handles.backgroundImage || ''} w-100 db`}
          style={{
            maxHeight: maxHeight,
            objectFit: maxHeight !== 'none' ? 'cover' : 'initial'
          }}
        />

        {/* Renderização das Bolinhas de Produto */}
        {products.map((product, index) => {
          const isOpen = activePin === index

          return (
            <div
              key={`${product.productId}-${index}`}
              className={`${handles.pinContainer || ''}`}
              style={{
                top: `${product.topPosition}%`,
                left: `${product.leftPosition}%`,
                zIndex: isOpen ? 99 : 10
              }}
            >
              {!isOpen && <div className={`${handles.pinPulse || ''}`} />}

              <button
                className={`${handles.pinButton || ''}`}
                style={{ backgroundColor: 'transparent' }}
                onClick={() => handlePinClick(index)}
              >
                {isOpen ? (
                  <span className={`${handles.pinButtonCloseText || ''}`}>✕</span>
                ) : (
                  <span className={`${handles.pinButtonCircle || ''}`} />
                )}
              </button>

              {isOpen && (
                <MobilePopover isMobile={isMobile}>
                  <ProductCard
                    productId={product.productId}
                    onClose={() => setActivePin(null)}
                  />
                </MobilePopover>
              )}
            </div>
          )
        })}

        {/* Renderização Condicional do Botão de Link (Isolado por dispositivo) */}
        {isButtonEnabled && buttonUrl && (
          <a
            href={buttonUrl}
            className={`${handles.bannerLinkButton || ''}`}
            style={{
              position: 'absolute',
              top: `${buttonTop}%`,
              left: `${buttonLeft}%`,
              transform: 'translate(-50%, -50%)',
              backgroundColor: buttonBgColor,
              color: buttonTextColor,
              padding: isMobile ? '10px 20px' : '12px 24px', // Levemente menor no mobile para encaixar melhor
              borderRadius: '3.125rem',
              fontSize: isMobile ? '0.6875rem' : '0.75rem',
              fontWeight: 600,
              textDecoration: 'none',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              zIndex: 20,
              boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
              whiteSpace: 'nowrap',
              fontFamily: 'Montserrat, sans-serif',
              transition: 'transform 0.2s ease, opacity 0.2s ease'
            }}
          >
            {buttonText}
          </a>
        )}
      </div>
    </div>
  )
}

ShopTheLook.schema = {
  title: 'Shop The Look - Customizado',
  type: 'object',
  properties: {
    // SEÇÃO DESKTOP
    desktopTitle: {
      title: "--- CONFIGURAÇÕES DESKTOP ---",
      type: "string",
      widget: { "ui:widget": "hidden" }
    },
    desktopEnabled: { title: 'Ativar Componente no Desktop?', type: 'boolean', default: true },
    desktopImageSrc: { title: 'Imagem (Desktop)', type: 'string', widget: { 'ui:widget': 'image-uploader' } },
    desktopImageAlt: { title: 'Texto Alt (Desktop)', type: 'string' },
    desktopMaxWidth: { title: 'Largura Máxima (Ex: 1200px ou 100%)', type: 'string', default: '100%' },
    desktopMaxHeight: { title: 'Altura Máxima (Ex: 600px ou none)', type: 'string', default: 'none' },
    desktopMarginTop: { title: 'Espaço para Cima / Margem Superior', type: 'string', default: '0px' },
    desktopMarginBottom: { title: 'Espaço para Baixo / Margem Inferior', type: 'string', default: '0px' },
    desktopPaddingSides: { title: 'Espaço para os Lados / Recuo Lateral', type: 'string', default: '0px' },
    desktopProducts: {
      title: 'Produtos e Bolinhas (Desktop)',
      type: 'array',
      items: {
        type: 'object',
        properties: {
          productId: { title: 'ID do Produto (VTEX)', type: 'string' },
          topPosition: { title: 'Eixo Y Vertical (%)', type: 'number', default: 50 },
          leftPosition: { title: 'Eixo X Horizontal (%)', type: 'number', default: 50 }
        }
      }
    },
    // Botão exclusivo Desktop organizado logo abaixo da seção desktop
    desktopButtonEnabled: { title: 'Ativar Botão de Link no DESKTOP?', type: 'boolean', default: false },
    desktopButtonText: { title: 'Texto do Botão (Desktop)', type: 'string', default: 'COMPRAR' },
    desktopButtonUrl: { title: 'URL de Link (Desktop)', type: 'string', default: '' },
    desktopButtonBgColor: { title: 'Cor de Fundo Botão (Desktop)', type: 'string', default: '#000000' },
    desktopButtonTextColor: { title: 'Cor do Texto Botão (Desktop)', type: 'string', default: '#ffffff' },
    desktopButtonTop: { title: 'Posição Vertical Botão Desktop Y (%)', type: 'number', default: 80 },
    desktopButtonLeft: { title: 'Posição Horizontal Botão Desktop X (%)', type: 'number', default: 50 },

    // SEÇÃO MOBILE
    mobileTitle: {
      title: "--- CONFIGURAÇÕES MOBILE ---",
      type: "string",
      widget: { "ui:widget": "hidden" }
    },
    mobileEnabled: { title: 'Ativar Componente no Mobile?', type: 'boolean', default: true },
    mobileImageSrc: { title: 'Imagem (Mobile)', type: 'string', widget: { 'ui:widget': 'image-uploader' } },
    mobileImageAlt: { title: 'Texto Alt (Mobile)', type: 'string' },
    mobileMaxWidth: { title: 'Largura Máxima Mobile', type: 'string', default: '100%' },
    mobileMaxHeight: { title: 'Altura Máxima Mobile', type: 'string', default: 'none' },
    mobileMarginTop: { title: 'Espaço para Cima Mobile', type: 'string', default: '0px' },
    mobileMarginBottom: { title: 'Espaço para Baixo Mobile', type: 'string', default: '0px' },
    mobilePaddingSides: { title: 'Espaço para os Lados Mobile', type: 'string', default: '0px' },
    mobileProducts: {
      title: 'Produtos e Bolinhas (Mobile)',
      type: 'array',
      items: {
        type: 'object',
        properties: {
          productId: { title: 'ID do Produto (VTEX)', type: 'string' },
          topPosition: { title: 'Eixo Y Vertical Mobile (%)', type: 'number', default: 50 },
          leftPosition: { title: 'Eixo X Horizontal Mobile (%)', type: 'number', default: 50 }
        }
      }
    },
    // Botão exclusivo Mobile organizado logo abaixo da seção mobile
    mobileButtonEnabled: { title: 'Ativar Botão de Link no MOBILE?', type: 'boolean', default: false },
    mobileButtonText: { title: 'Texto do Botão (Mobile)', type: 'string', default: 'VER PRODUTOS' },
    mobileButtonUrl: { title: 'URL de Link (Mobile)', type: 'string', default: '' },
    mobileButtonBgColor: { title: 'Cor de Fundo Botão (Mobile)', type: 'string', default: '#000000' },
    mobileButtonTextColor: { title: 'Cor do Texto Botão (Mobile)', type: 'string', default: '#ffffff' },
    mobileButtonTop: { title: 'Posição Vertical Botão Mobile Y (%)', type: 'number', default: 85 },
    mobileButtonLeft: { title: 'Posição Horizontal Botão Mobile X (%)', type: 'number', default: 50 }
  }
}

export default ShopTheLook
