import React from 'react'

interface ArrowRightIAiconProps {
  width?: number
  height?: number
}

const ArrowRightIAicon: React.FC<ArrowRightIAiconProps> = ({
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
      <use href="#nav-thin-caret--right" xlinkHref="#nav-thin-caret--right" />
    </svg>
  )
}

export default ArrowRightIAicon
