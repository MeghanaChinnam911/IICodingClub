export default function ClubLogo({ darkMode, className = 'h-11 sm:h-12 w-auto' }) {
  const src = darkMode ? '/logos/logo-dark-mode.png' : '/logos/logo-light-mode.png';

  return (
    <img
      src={src}
      alt="Vignan Coding Club Logo"
      className={`${className} object-contain shrink-0 select-none transition-opacity duration-200`}
      draggable={false}
    />
  );
}
