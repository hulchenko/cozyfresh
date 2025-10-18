interface AboutSectionProps {
  showHeader?: boolean;
}

export function AboutSection({ showHeader = true }: AboutSectionProps) {
  return (
    <section
      className={`${showHeader ? "py-12" : "pt-24 pb-12"}`}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        {showHeader && (
          <div className="text-center mb-10">
            <h2 className="font-heading text-4xl sm:text-5xl font-light leading-tight tracking-tight mb-4">
              About <span className="text-neon-mint-400">Us</span>
            </h2>
            <p className="text-light-muted text-lg max-w-2xl mx-auto">
              Meet the team behind your sparkling clean spaces
            </p>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-2 gap-12 items-center mb-12">
          {/* Story Content */}
          <div className="space-y-4">
            <div className="prose prose-lg">
              <p className="text-light-text leading-relaxed text-lg">
                Hi, we&apos;re Elena and Natalia! After years of helping
                families keep their homes sparkling clean, we decided to start
                our own locally owned business right here in Calgary.
              </p>
              <p className="text-light-text leading-relaxed">
                Our clients know us for being reliable, detail-oriented, and
                always willing to go the extra mile—whether that means tackling
                stubborn pet hair, making kitchens and bathrooms shine, or
                leaving every room feeling fresh and welcoming.
              </p>
              <p className="text-light-text leading-relaxed">
                We take pride in being a small Canadian business built on trust,
                care, and the joy of making your home feel its best.
              </p>
            </div>

            {/* Mission Statement */}
            <div className="relative mt-8 p-6 bg-gradient-to-br from-neon-mint-400/5 to-neon-mint-400Light/5 border border-neon-mint-400/20 rounded-2xl">
              <div className="absolute top-4 left-4 text-neon-mint-400/20">
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h4v10h-10z" />
                </svg>
              </div>
              <p className="text-light-text leading-relaxed text-lg font-medium italic pl-8">
                We&apos;re not just cleaners, we&apos;re a team that shows up
                with heart, hustle, and an eye for detail. Whether it&apos;s your
                home, your office, or your Airbnb, we treat your space like
                it&apos;s our own. You&apos;ll feel the difference, not just see
                it.
              </p>
            </div>

            {/* Values */}
            <div className="grid grid-cols-2 gap-6 pt-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-neon-mint-400 mb-2">2</div>
                <div className="text-sm text-light-muted">Dedicated Founders</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-neon-mint-400 mb-2">
                  100%
                </div>
                <div className="text-sm text-light-muted">Women-Owned</div>
              </div>
            </div>
          </div>

          {/* Team Photo - Large */}
          <div className="relative">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl">
              <img
                src="/images/staff-3.webp"
                alt="COZYFRESH Team - Professional Cleaning Service"
                className="w-full h-[500px] object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
              <div className="absolute bottom-6 left-6 text-white">
                <p className="text-lg font-medium">Our Amazing Team</p>
                <p className="text-sm opacity-90">
                  Dedicated to making your home sparkle
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Individual Team Members */}
        <div className="grid md:grid-cols-2 gap-12 max-w-4xl mx-auto">
          {/* Natalia */}
          <div className="text-center group">
            <div className="relative mb-6 inline-block">
              <div className="w-48 h-48 mx-auto rounded-full overflow-hidden shadow-xl ring-4 ring-dark-border">
                <img
                  src="/images/staff-1.webp"
                  alt="Natalia - Co-founder of COZYFRESH"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-neon-mint-400 rounded-full flex items-center justify-center shadow-lg">
                <svg
                  className="w-6 h-6 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            </div>
            <h3 className="text-2xl font-semibold text-light-text mb-2">
              Natalia
            </h3>
            <p className="text-neon-mint-400 font-medium mb-3">
              Co-Founder & Lead Cleaner
            </p>
            <p className="text-light-muted text-sm leading-relaxed">
              Detail-oriented perfectionist who ensures every corner sparkles.
              Specializes in deep cleaning and organization.
            </p>
          </div>

          {/* Elena */}
          <div className="text-center group">
            <div className="relative mb-6 inline-block">
              <div className="w-48 h-48 mx-auto rounded-full overflow-hidden shadow-xl ring-4 ring-dark-border">
                <img
                  src="/images/staff-2.webp"
                  alt="Elena - Co-founder of COZYFRESH"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-neon-mint-400 rounded-full flex items-center justify-center shadow-lg">
                <svg
                  className="w-6 h-6 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                  />
                </svg>
              </div>
            </div>
            <h3 className="text-2xl font-semibold text-light-text mb-2">Elena</h3>
            <p className="text-neon-mint-400 font-medium mb-3">
              Co-Founder & Client Relations
            </p>
            <p className="text-light-muted text-sm leading-relaxed">
              Customer service expert who builds lasting relationships. Ensures
              every client feels valued and satisfied.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
