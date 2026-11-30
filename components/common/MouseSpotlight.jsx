'use client';

export default function MouseSpotlight({
  as: Tag = 'div',
  className = '',
  style,
  glow = 'rgba(59, 130, 246, 0.25)',
  accent,
  children,
  ...props
}) {
  function handleMouseMove(e) {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }

  const mergedStyle = {
    ...style,
    '--spot-glow': glow,
    ...(accent ? { '--spot-accent': accent } : {}),
  };

  return (
    <Tag
      onMouseMove={handleMouseMove}
      className={`mouse-spotlight-card ${className}`.trim()}
      style={mergedStyle}
      {...props}
    >
      <div className="mouse-spotlight-content">{children}</div>
    </Tag>
  );
}