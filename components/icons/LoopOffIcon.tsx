import React from 'react';

interface IconProps {
  className?: string;
}

const LoopOffIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 4.5l15 15" />
  </svg>
);

export default LoopOffIcon;
