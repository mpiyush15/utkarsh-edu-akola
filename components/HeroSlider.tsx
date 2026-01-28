'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';

interface HeroSliderProps {
  onEnrollClick?: (courseName?: string) => void;
}

interface S3Image {
  key: string;
  url: string;
}

export default function HeroSlider({ onEnrollClick }: HeroSliderProps) {
  const [s3Images, setS3Images] = useState<S3Image[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Fetch signed URLs from API
  useEffect(() => {
    const fetchImages = async () => {
      try {
        const response = await fetch('/api/s3-images');
        const data = await response.json();
        if (data.images && data.images.length > 0) {
          setS3Images(data.images);
        } else {
          // Fallback to default banner if no S3 images
          setS3Images([
            { key: 'default', url: '/banner-placeholder.svg' },
            { key: 'external', url: 'https://ik.imagekit.io/qujrbo6v2/Untitled-1.gif' }
          ]);
        }
      } catch (error) {
        console.error('Error fetching S3 images:', error);
        // Fallback banner on error
        setS3Images([
          { key: 'default', url: '/banner-placeholder.svg' },
          { key: 'external', url: 'https://ik.imagekit.io/qujrbo6v2/Untitled-1.gif' }
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchImages();
  }, []);

  // Auto-rotate images every 5 seconds
  useEffect(() => {
    if (s3Images.length > 0) {
      const interval = setInterval(() => {
        setCurrentImageIndex((prev) => (prev + 1) % s3Images.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [s3Images.length]);

  return (
    <div className="relative bg-white overflow-hidden">
      {/* Image Carousel */}
      {!isLoading && s3Images.length > 0 && (
        <div className="relative w-full h-[600px] md:h-[700px]">
          <Image
            src={s3Images[currentImageIndex].url}
            alt="Utkarsh Education Banner"
            fill
            className="object-contain"
            priority
            sizes="100vw"
            unoptimized
          />
          
          {/* Navigation dots */}
          {s3Images.length > 1 && (
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 z-10">
              {s3Images.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentImageIndex(index)}
                  className={`w-3 h-3 rounded-full transition-all ${
                    index === currentImageIndex ? 'bg-white' : 'bg-white/50'
                  }`}
                  aria-label={`Go to image ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="w-full h-[600px] md:h-[700px] bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 flex items-center justify-center">
          <div className="text-white text-2xl">Loading...</div>
        </div>
      )}
    </div>
  );
}
