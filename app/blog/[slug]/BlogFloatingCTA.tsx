'use client';

import { useEffect, useState } from 'react';

export function BlogFloatingCTA() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const content = document.getElementById('blog-main-content');
      if (!content) return;

      const rect = content.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const startThreshold = rect.top < windowHeight * 0.5;
      const endThreshold = rect.bottom > windowHeight * 0.5;

      setIsVisible(startThreshold && endThreshold);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <a
      href="https://app.prepgrind.com/signup/banking"
      target="_blank"
      rel="noopener noreferrer"
      className={`fixed left-0 top-1/2 z-[100] flex items-center justify-center bg-[#cc0000] text-white text-sm font-semibold py-6 px-2 rounded-r-lg shadow-2xl hover:bg-[#a30000] transition-all duration-500 ease-in-out border-r-2 border-y-2 border-white/20 no-underline ${
        isVisible
          ? 'translate-x-0 opacity-100'
          : '-translate-x-full opacity-0 pointer-events-none'
      }`}
      style={{
        writingMode: 'vertical-rl',
        textOrientation: 'mixed',
        transform: `translate(${isVisible ? '0' : '-100%'}, -50%)`,
      }}
    >
      Take a FREE MOCK Test Now
    </a>
  );
}
