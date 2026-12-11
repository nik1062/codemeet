import React, { useRef, useState, useLayoutEffect } from 'react';

export default function SpringSlidingTabs({ items, activeItem, onChange, className = '' }) {
  const containerRef = useRef(null);
  const itemRefs = useRef({});
  const [indicator, setIndicator] = useState({ left: 0, top: 0, width: 0, height: 0, ready: false });

  useLayoutEffect(() => {
    const update = () => {
      const el = itemRefs.current[activeItem];
      if (el) {
        setIndicator({
          left: el.offsetLeft,
          top: el.offsetTop,
          width: el.offsetWidth,
          height: el.offsetHeight,
          ready: true
        });
      }
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [activeItem, items]);

  return (
    <div
      ref={containerRef}
      role="tablist"
      className={`relative inline-flex flex-nowrap items-center gap-0.5 p-1 rounded-pill bg-mist border border-bone max-w-full overflow-x-auto ${className}`}
    >
      {indicator.ready && (
        <span
          aria-hidden="true"
          className="absolute rounded-pill bg-ink-black pointer-events-none"
          style={{
            left: `${indicator.left}px`,
            top: `${indicator.top}px`,
            width: `${indicator.width}px`,
            height: `${indicator.height}px`,
            transition:
              'left 360ms cubic-bezier(0.34, 1.56, 0.64, 1), top 360ms cubic-bezier(0.34, 1.56, 0.64, 1), width 360ms cubic-bezier(0.34, 1.56, 0.64, 1), height 360ms cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        />
      )}

      {items.map((item) => {
        const isActive = item === activeItem;
        return (
          <button
            key={item}
            ref={(node) => {
              if (node) itemRefs.current[item] = node;
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item)}
            className={`relative z-10 px-2.5 py-1 rounded-pill font-display text-[12px] font-bold whitespace-nowrap transition-colors duration-150 cursor-pointer border-0 bg-transparent ${
              isActive ? 'text-signal-white' : 'text-carbon hover:text-ink-black'
            }`}
          >
            {item}
          </button>
        );
      })}
    </div>
  );
}
