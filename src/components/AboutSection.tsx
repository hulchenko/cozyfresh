export function AboutSection() {
  return (
    <div className="container mx-auto py-16">
      <div className="grid gap-8 md:grid-cols-2 items-center">
        <div>
          <h1 className="font-heading text-2xl sm:text-4xl font-normal leading-tight tracking-tight mb-8">
            <span className="text-brand-pink">About</span> Us
          </h1>
          <img src="/images/img-8.jpeg" alt="Elena and Natalia, Crystal Clean Calgary" className="w-full max-w-xs rounded-xl shadow-soft mb-6 md:mb-0" />
        </div>
        <div>
          <p className="text-lg text-gray-700">
            Hi, we’re Elena and Natalia! After years of helping families keep their homes sparkling clean, we decided to start our own locally owned business
            right here in Calgary. Our clients know us for being reliable, detail-oriented, and always willing to go the extra mile—whether that means tackling
            stubborn pet hair, making kitchens and bathrooms shine, or leaving every room feeling fresh and welcoming. We take pride in being a small Canadian
            business built on trust, care, and the joy of making your home feel its best.
          </p>
        </div>
      </div>
    </div>
  );
}
