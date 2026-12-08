import { useEffect, useRef, useState } from "react";

const ServiceCard = ({ title, description }) => {
  const cardRef = useRef(null);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    const card = cardRef.current;

    const touchDevice = window.matchMedia(
      "(hover: none) and (pointer: coarse)"
    );

    if (!card || !touchDevice.matches) return;
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsActive(entry.isIntersecting);
      },
      {
        rootMargin: "-25% 0px -25% 0px",
        threshold: 0,
      }
    );

    observer.observe(card);

    return () => observer.disconnect();
  }, []);

  return (
    <article
      ref={cardRef}
      className={`
        rounded-xl p-6
        border border-slate-200
        transition-all duration-300 ease-out
        hover:-translate-y-1
        hover:shadow-lg
        hover:bg-white
        motion-reduce:transition-none
        motion-reduce:translate-y-0
        ${
          isActive
            ? "-translate-y-1 shadow-lg bg-slate-100"
            : "bg-slate-200 shadow-sm"
        }
      `}
    >
      <h3 className="text-xl font-bold text-sky-700">
        {title}
      </h3>

      <p className="mt-3 text-slate-700">
        {description}
      </p>
    </article>
  );
};

export default ServiceCard;