import React from 'react'

interface ArrowLeftIAiconProps {
  width?: number
  height?: number
}

const ArrowLeftIAicon: React.FC<ArrowLeftIAiconProps> = ({
  width = 20,
  height = 20,
}) => {
  return (
    <svg
      fill="none"
      width={width}
      height={height}
      viewBox="0 0 16 16"
      xmlns="http://www.w3.org/2000/svg"
    >
      <use href="#nav-thin-caret--left" xlinkHref="#nav-thin-caret--left" />
    </svg>
  )
}

export default ArrowLeftIAicon
