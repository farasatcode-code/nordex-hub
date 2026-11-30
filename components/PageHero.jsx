export default function PageHero({ title, subtitle, icons }) {
  return (
    <section className="services-hero page-hero">
      <div className="container">
        <div className="row align-items-center g-4 g-lg-5">
          <div className="col-lg-8">
            <h1 className="wow fadeInUp" data-wow-delay=".1s">
              {title}
            </h1>
            <p className="wow fadeInUp" data-wow-delay=".2s">
              {subtitle}
            </p>
          </div>

          <div className="col-lg-4 d-none d-lg-block">
            <div className="about-hero-panel wow fadeInRight" data-wow-delay=".3s">
              {icons.map((icon, index) => (
                <div className="about-hero-panel-icon" key={`${icon}-${index}`}>
                  <i className={icon} aria-hidden="true" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
