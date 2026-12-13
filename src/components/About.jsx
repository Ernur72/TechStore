function About() {
  return (
    <section className="about-section" id="about">
      <div className="section-heading">
        <p className="eyebrow">ABOUT OUR STORE</p>
        <h2>Technology for Everyday Life</h2>
        <p>
          TechStore helps customers discover technology products for studying,
          working, entertainment and everyday use.
        </p>
      </div>

      <div className="about-grid">
        <article className="about-card">
          <div className="about-icon">✦</div>
          <h3>Our Mission</h3>
          <p>
            Make modern technology easier to discover and choose through a
            convenient shopping experience.
          </p>
        </article>

        <article className="about-card">
          <div className="about-icon">◇</div>
          <h3>Our Products</h3>
          <p>
            Explore smartphones, computers, headphones, cameras, tablets and
            smart accessories in one catalog.
          </p>
        </article>

        <article className="about-card">
          <div className="about-icon">♡</div>
          <h3>Customer Support</h3>
          <p>
            We aim to make product information clear and help customers navigate
            their shopping experience.
          </p>
        </article>
      </div>

      <div className="contact-panel" id="contact">
        <div>
          <p className="eyebrow">GET IN TOUCH</p>
          <h2>Contact TechStore</h2>
          <p>Have a question about a product? Contact our demo support team.</p>
        </div>

        <div className="contact-details">
          <p>
            <strong>Email:</strong>{" "}
            <a href="mailto:support@techstore.example">
              support@techstore.example
            </a>
          </p>
          <p>
            <strong>Phone:</strong>{" "}
            <a href="tel:+77000000000">+7 (700) 000-00-00</a>
          </p>
          <p>
            <strong>Location:</strong> Almaty, Kazakhstan
          </p>
        </div>
      </div>
    </section>
  );
}

export default About;
