import React from 'react';

const VerificationBadge = ({ className = "w-4 h-4" }: { className?: string }) => {
  return (
    <svg 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Verified"
    >
      <circle cx="12" cy="12" r="12" fill="#3B82F6"/>
      <path d="M7 13L10 16L17 9" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
};

export default VerificationBadge;