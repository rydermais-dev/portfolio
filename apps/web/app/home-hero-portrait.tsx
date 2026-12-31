export function HomeHeroPortrait() {
  return <div className="home-hero-scene" aria-hidden="true">
    <div className="home-hero-orbit" data-portrait-light />
    <div className="home-hero-photo tilt-card" data-portrait-light>
      <div className="home-hero-portrait-mat">
        <img className="home-hero-portrait-background" src="/images/hero-portrait-background.webp" width="840" height="840" alt="" fetchPriority="high" />
        <span className="home-hero-portrait-reveal-border" />
      </div>
      <div className="home-hero-portrait-subject">
        <div className="home-hero-portrait-figure" data-portrait-light>
          <img src="/images/hero-portrait-foreground.webp" width="840" height="840" alt="" fetchPriority="high" />
          <div className="home-hero-portrait-lighting">
            <span className="portrait-light-spot" />
            {(['left','right','top','bottom'] as const).map(direction =>
              <img key={direction} className={'portrait-light-map portrait-light-map--' + direction}
                src={'/images/hero-portrait-light-' + direction + '.webp'} width="512" height="512" alt="" decoding="async" />)}
          </div>
        </div>
      </div>
    </div>
    <div className="home-hero-spark" />
  </div>;
}
