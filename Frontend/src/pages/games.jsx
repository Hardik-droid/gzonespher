import React from "react";

// Games Page Component (static marketing / gallery, no gamepost routes)
const Games = () => {
  return (
    // Main wrapper for the entire Games page
    <div className="games-page font-sans m-0 p-0 box-border">
      {/* Hero Section */}
      <section
        className="hero-section h-screen text-white flex items-center justify-center text-center bg-cover bg-center"
        style={{ backgroundImage: "url('/images/Gamespage/gamesbackground.jpg')" }}
      >
        {/* Hero Content */}
        <div className="hero-content">
          <h1 className="text-4xl md:text-5xl font-bold">
            Predict the future by <br />
            <span className="text-white block">creating it</span>
          </h1>
          <p className="my-4 text-sm md:text-base">You didn't come this far to stop</p>
          <button className="bg-white text-black px-8 py-3 border-none rounded-full cursor-pointer font-bold hover:bg-gray-100 transition-colors">
            Create it
          </button>
        </div>
      </section>

      {/* Gallery Section with Masonry Layout */}
      <section className="gallery-section py-16 px-5 bg-white text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">Gallery</h2>
        <p className="mb-8 text-gray-600">
          Provide a short description of the gallery, highlighting key things.
        </p>

        {/* Responsive Masonry Layout for Images */}
        <div className="gallery-masonry columns-1 md:columns-2 lg:columns-3 gap-4">
          {/* Gallery Images */}
          {[
            "gaming.png",
            "gaming2.png",
            "gaming3.png",
            "gaming4.jpg",
            "gaming5.jpg",
            "gaming6.jpg",
            "gaming.png",
            "gaming2.png",
            "gaming3.png",
          ].map((img, idx) => (
            <img
              key={idx}
              src={`/images/${img}`}
              alt={`Gallery ${idx + 1}`}
              className="w-full mb-4 rounded-xl block break-inside-avoid shadow-lg hover:scale-105 transition-transform duration-300 object-cover"
            />
          ))}
        </div>
      </section>

      {/* Light Services Section (PS5, PS4) */}
      <section className="services-section-alt bg-blue-50 py-20 px-5 text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">Our services</h2>
        <p className="max-w-2xl mx-auto mb-10 text-gray-700 text-base">
          Provide a general summary of the services you provide, highlighting key features and
          benefits for potential clients.
        </p>

        {/* Service Cards */}
        <div className="services-cards flex justify-center flex-wrap gap-10">
          {["PS5", "PS4"].map((title, idx) => (
            <div
              key={title}
              className="service-card-alt w-80 bg-transparent rounded-2xl overflow-hidden relative"
            >
              {/* Service Image */}
              <div
                className="service-image w-full h-48 bg-cover bg-center rounded-2xl"
                style={{ backgroundImage: `url('/images/Gamespage/${title}.jpg')` }}
              ></div>
              {/* Service Description Box */}
              <div className="service-content bg-white p-8 -mt-10 mx-10 rounded-xl shadow-lg relative z-10">
                <h3 className="text-xl font-semibold mb-3">{title}</h3>
                <p className="text-sm text-gray-800">
                  Write a short text about your service. Highlight key benefits for potential
                  clients.
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Dark Services Section (PC, Xbox, Mobile) */}
      <section className="services-section-dark bg-slate-900 py-20 px-5 text-center text-white">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">Our services</h2>
        <p className="max-w-2xl mx-auto mb-10 text-slate-300 text-base">
          Provide a general summary of the services you provide, highlighting key features and
          benefits for potential clients.
        </p>

        {/* More Services */}
        <div className="services-cards flex justify-center flex-wrap gap-10">
          {["pc", "Xbox", "mobile"].map((platform) => (
            <div
              key={platform}
              className="service-card-alt w-80 bg-transparent rounded-2xl overflow-hidden relative"
            >
              {/* Image for each platform */}
              <div
                className="service-image w-full h-48 bg-cover bg-center rounded-t-2xl"
                style={{ backgroundImage: `url('/images/Gamespage/${platform}.jpg')` }}
              ></div>
              {/* Text Content */}
              <div className="service-content bg-white p-8 -mt-10 mx-4 rounded-b-2xl shadow-lg relative z-10 text-black">
                <h3 className="text-xl font-semibold mb-3">{platform.toUpperCase()}</h3>
                <p className="text-sm text-gray-800">
                  Write a short text about your service. Highlight key benefits for potential
                  clients.
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Split Layout Section with Text and Image Side-by-Side */}
      <section className="services-split-section bg-white py-20 px-5 text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900">Our services</h2>
        <p className="max-w-2xl mx-auto mb-12 text-base text-gray-600">
          Provide a general summary of the services you provide, highlighting key features and
          benefits for potential clients.
        </p>

        {/* Split Layout Container: Image on one side, text on the other */}
        <div className="services-split-container flex justify-center items-center gap-12 max-w-6xl mx-auto flex-wrap">
          {/* Left Side Image */}
          <div className="services-split-image">
            <img
              src="/images/game_wall.jpg"
              alt="Services Visual"
              className="w-96 md:w-[420px] rounded-2xl object-cover"
            />
          </div>

          {/* Right Side Text */}
          <div className="services-split-text flex-1 text-left min-w-[300px]">
            {["Online Gaming Sites", "Service title", "Service title"].map((heading, idx) => (
              <div key={idx} className="service-text-block mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-2">{heading}</h4>
                <p className="text-sm text-gray-600">
                  Write a short text about your service. Highlight key benefits for potential
                  clients.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Games;
