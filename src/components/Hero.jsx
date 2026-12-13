function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-content">
        <p className="eyebrow hero-eyebrow">DISCOVER THE FUTURE</p>

        <h1>
          Technology that moves you <span>forward.</span>
        </h1>

        <p className="hero-description">
          Discover smartphones, laptops, audio devices and smart accessories for
          work, study and entertainment.
        </p>

        <div className="hero-buttons">
          <a className="button button-light" href="#products">
            Explore Products
          </a>

          <a className="button button-hero-outline" href="#about">
            About TechStore
          </a>
        </div>

        <div className="hero-benefits">
          <span>✓ Quality products</span>
          <span>✓ Customer support</span>
          <span>✓ Convenient shopping</span>
        </div>
      </div>

      <div className="hero-visual">
        <div className="hero-circle">
          <div className="hero-device hero-device-phone">▯</div>
          <div className="hero-device hero-device-laptop">▱</div>
          <div className="hero-device hero-device-watch">◉</div>
          <span className="hero-sparkle sparkle-one">✦</span>
          <span className="hero-sparkle sparkle-two">✧</span>
        </div>
      </div>
    </section>
  );
}

export default Hero;
