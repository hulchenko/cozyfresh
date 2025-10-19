import React from "react";
import Image from "next/image";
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

  // Dark theme gradient colors for each card
  const gradients = [
    "from-dark-elevated to-dark-surface border-neon-mint-400/20",
    "from-dark-surface to-dark-bg border-neon-mint-400/20",
    "from-dark-elevated to-dark-surface border-neon-mint-400/20",
    "from-dark-surface to-dark-bg border-neon-mint-400/20",
  ];

  const iconColors = [
    "bg-neon-mint-400",
    "bg-fresh-yellow",
    "bg-neon-mint-500",
    "bg-bright-gold",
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
                className={`inline-flex items-center justify-center w-16 h-16 ${currentIconColor} rounded-2xl mb-4 shadow-lg relative`}
              >
                <Image
                  src={iconSrc}
                  alt=""
                  width={32}
                  height={32}
                  className="object-contain filter brightness-0 invert opacity-90"
                />
              </div>
            )}
        <CardTitle className="font-heading text-2xl text-light-text">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="relative z-10 px-8 pb-8 pt-0">
        <CardDescription className="text-base text-light-muted leading-relaxed">
          {description}
        </CardDescription>
      </CardContent>

      {/* Decorative elements */}
      <div className="absolute top-4 right-4 w-20 h-20 bg-neon-mint-400/5 rounded-full blur-xl"></div>
      <div className="absolute bottom-4 left-4 w-16 h-16 bg-neon-mint-400/10 rounded-full blur-lg"></div>
    </Card>
  );
}
