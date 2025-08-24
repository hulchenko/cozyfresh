import React from "react";

interface ServiceCardProps {
  icon?: string;
  image?: string;
  imageAlt?: string;
  title: string;
  description: string;
}

export function ServiceCard({ icon, image, imageAlt, title, description }: ServiceCardProps) {
  const iconSrc = icon && icon.startsWith("/icons/") ? icon : undefined;
  const isImageOnly = !!image && !icon && !title && !description;
  if (isImageOnly) {
    return (
      <div className="bg-brand-pinkCard rounded-xl shadow-soft h-full min-h-[340px] flex items-center justify-center overflow-hidden">
        <img src={image} alt={imageAlt || "Service image"} className="w-full h-full object-cover rounded-xl" loading="lazy" />
      </div>
    );
  }
  return (
    <div className="bg-brand-pinkCard rounded-xl shadow-soft p-6 flex flex-col items-center text-center h-full min-h-[340px]">
      {/* Icon or image at the top */}
      {image ? (
        <img src={image} alt={imageAlt || "Service image"} className="w-16 h-16 mb-4 mx-auto object-contain rounded-xl" loading="lazy" />
      ) : iconSrc ? (
        <div className="flex-1 flex flex-col justify-center items-center w-full">
          <span className="bg-white shadow-soft rounded-full flex items-center justify-center w-24 h-24 mb-4 mx-auto">
            <img src={iconSrc} alt="" className="w-16 h-16 object-contain" loading="lazy" />
          </span>
        </div>
      ) : null}
      {/* Title and description at the bottom */}
      <div className="w-full mt-auto">
        <h3 className="font-heading text-lg mb-2">{title}</h3>
        <p className="text-gray-700 text-sm">{description}</p>
      </div>
    </div>
  );
}
