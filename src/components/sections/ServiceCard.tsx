import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ServiceCardProps {
  icon?: string;
  title: string;
  description: string;
  index?: number;
}

export function ServiceCard({
  icon,
  title,
  description,
  index = 0,
}: ServiceCardProps) {
  const iconSrc = icon && icon.startsWith("/icons/") ? icon : undefined;

  // Modern gradient colors for each card
  const gradients = [
    "from-blue-50 to-indigo-100 border-blue-200",
    "from-emerald-50 to-green-100 border-emerald-200",
    "from-purple-50 to-violet-100 border-purple-200",
    "from-rose-50 to-pink-100 border-rose-200",
  ];

  const iconColors = [
    "bg-blue-500",
    "bg-emerald-500",
    "bg-purple-500",
    "bg-rose-500",
  ];

  const currentGradient = gradients[index % gradients.length];
  const currentIconColor = iconColors[index % iconColors.length];

  return (
    <Card
      className={`relative bg-gradient-to-br ${currentGradient} overflow-hidden transition-all hover:shadow-lg`}
    >
      <CardHeader className="relative z-10 p-8">
        {/* Icon */}
        {iconSrc && (
          <div
            className={`inline-flex items-center justify-center w-16 h-16 ${currentIconColor} rounded-2xl mb-4 shadow-lg`}
          >
            <img
              src={iconSrc}
              alt=""
              className="w-8 h-8 object-contain filter brightness-0 invert"
              loading="lazy"
            />
          </div>
        )}
        <CardTitle className="font-heading text-2xl text-gray-900">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="relative z-10 px-8 pb-8 pt-0">
        <CardDescription className="text-base text-gray-600 leading-relaxed">
          {description}
        </CardDescription>
      </CardContent>

      {/* Decorative elements */}
      <div className="absolute top-4 right-4 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
      <div className="absolute bottom-4 left-4 w-16 h-16 bg-white/5 rounded-full blur-lg"></div>
    </Card>
  );
}
