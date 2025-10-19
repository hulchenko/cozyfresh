export function AboutSection() {
  return (
    <section className="pt-24 pb-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="font-heading text-4xl sm:text-5xl font-light leading-tight tracking-tight mb-4">
            About <span className="text-neon-mint-400">Us</span>
          </h2>
          <p className="text-light-muted text-lg max-w-2xl mx-auto">
            A women-owned Calgary business built on trust and care
          </p>
        </div>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto mb-16">
          <div className="space-y-8">
            {/* Story Content */}
            <div className="space-y-6">
              <p className="text-light-text leading-relaxed text-xl font-light">
                Hi, we&apos;re Elena and Natalia. After years of helping Calgary
                families maintain beautiful homes, we founded our own cleaning
                service. Our clients know us for being reliable,
                detail-oriented, and always willing to go the extra mile—whether
                that means tackling stubborn pet hair, making kitchens and
                bathrooms shine, or leaving every room feeling fresh and
                welcoming.
              </p>
            </div>

            {/* Mission Statement */}
            <div className="relative p-8 bg-gradient-to-br from-neon-mint-400/5 to-neon-mint-400Light/5 border border-neon-mint-400/20 rounded-2xl">
              <div className="absolute top-6 left-6 text-neon-mint-400/20">
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h4v10h-10z" />
                </svg>
              </div>
              <p className="text-light-text leading-relaxed text-md font-light italic pl-12">
                We&apos;re not just cleaners, we&apos;re a team that shows up
                with heart, hustle, and an eye for detail. Whether it&apos;s
                your home, your office, or your Airbnb, we treat your space like
                it&apos;s our own. You&apos;ll feel the difference, not just see
                it.
              </p>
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
            <p className="text-neon-mint-400 font-medium mb-3">Co-Founder</p>
            <p className="text-light-muted text-sm leading-relaxed">
              Specializes in deep cleaning and organization with meticulous
              attention to detail.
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
            <h3 className="text-2xl font-semibold text-light-text mb-2">
              Elena
            </h3>
            <p className="text-neon-mint-400 font-medium mb-3">Co-Founder</p>
            <p className="text-light-muted text-sm leading-relaxed">
              Focuses on client relationships and ensuring every customer feels
              valued.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
