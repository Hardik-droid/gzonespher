import React from "react";
import Footer from "../components/footer.jsx";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen font-sans bg-black text-white">
      {/* Intro Section */}
      <section
        className="min-h-screen flex flex-col items-center justify-center text-center bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/images/Homepage/home1.jpg')" }}
      >
        <div className="bg-black/50 w-full h-full flex flex-col items-center justify-center ">
          <h1 className="text-5xl font-bold">GzoneSphere</h1>
          <p className="text-xl italic mt-2">Explore. Play. Conquer.</p>
          <button
            className="mt-6 px-8 py-3 text-lg bg-white text-black rounded-full hover:bg-black hover:text-white hover:scale-105 transition-transform duration-300"
            onClick={() => navigate("/comingsoon")}
          >
            Explore
          </button>
        </div>
      </section>

      {/* Explore Section */}
      <section
        className="bg-cover bg-center bg-no-repeat py-16"
        style={{ backgroundImage: "url('/images/Homepage/home2.jpg')" }}
      >
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-2">Explore</h2>
          <p className="text-gray-300 max-w-xl mx-auto mb-10">
            Provide a general summary of the services you provide, highlighting key features and
            benefits for potential clients.
          </p>
          <div className="flex flex-wrap justify-center gap-6">
            {[
              {
                title: "Dating In Gaming",
                image: "/images/Homepage/homedating.jpg",
              },
              {
                title: "Esports & Events",
                image: "/images/Homepage/eventesportshome.jpg",
              },
              { title: "Career", image: "/images/Homepage/careerhome.jpg" },
            ].map((item) => (
              <div
                key={item.title}
                onClick={() => navigate("/comingsoon")}
                className="cursor-pointer bg-black/40 backdrop-blur-sm rounded-xl w-72 p-5 hover:scale-105 transition-transform duration-300"
              >
                <div
                  className="h-40 bg-cover bg-center rounded-lg mb-4"
                  style={{ backgroundImage: `url('${item.image}')` }}
                />
                <h3 className="text-xl font-semibold">{item.title}</h3>
                <p className="text-sm text-gray-300 mt-2">
                  Write a short text about your service. Highlight key benefits.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Explore Games Section */}
      <section
        className="bg-cover bg-center bg-no-repeat py-16"
        style={{ backgroundImage: "url('/images/Homepage/gaming3.jpg')" }}
      >
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-2">Explore Games</h2>
          <p className="text-gray-300 max-w-xl mx-auto mb-10">
            Provide a general summary of the services you provide, highlighting key features and
            benefits.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 justify-items-center">
            {["homePS5.jpg", "homePS4.jpg", "homepc.jpg", "homexbox.jpg", "homemobile.jpg"].map(
              (img, idx) => (
                <div
                  key={idx}
                  onClick={() => navigate("/comingsoon")}
                  className="cursor-pointer bg-black/40 backdrop-blur-sm rounded-xl w-72 p-5 hover:scale-105 transition-transform duration-300"
                >
                  <div
                    className="h-40 bg-cover bg-center rounded-lg mb-4"
                    style={{ backgroundImage: `url('/images/Homepage/${img}')` }}
                  />
                  <h3 className="text-xl font-semibold">
                    {img.replace("home", "").replace(".jpg", "")}
                  </h3>
                  <p className="text-sm text-gray-300 mt-2">
                    Write a short text about your service. Highlight key benefits.
                  </p>
                </div>
              )
            )}
          </div>
        </div>
      </section>

      {/* Gaming Accessories Section */}
      <section
        className="bg-cover bg-center bg-no-repeat py-16"
        style={{ backgroundImage: "url('/images/Homepage/home4.jpg')" }}
      >
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-2">Gaming Accessories</h2>
          <p className="text-gray-300 max-w-xl mx-auto mb-10">
            Discover high-end accessories to enhance your gaming experience.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 justify-items-center">
            {["console.jpg", "console.jpg", "pc.jpg", "accessory.jpg"].map((img, idx) => (
              <div
                key={idx}
                onClick={() => navigate("/comingsoon")}
                className="cursor-pointer bg-black/40 backdrop-blur-sm rounded-xl w-72 p-5 hover:scale-105 transition-transform duration-300"
              >
                <div
                  className="h-40 bg-cover bg-center rounded-lg mb-4"
                  style={{ backgroundImage: `url('/images/${img}')` }}
                />
                <h3 className="text-xl font-semibold">Gaming Consoles</h3>
                <p className="text-sm text-gray-300">Write a short description of this category.</p>

                <button
                  onClick={() => navigate("/comingsoon")}
                  className="mt-4 px-5 py-2 border-2 border-white rounded-full text-white font-semibold hover:bg-white hover:text-black hover:scale-105 transition-all duration-300"
                >
                  See more
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ESports Events Banner */}
      <section
        className="h-[400px] flex items-center justify-center bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/images/Homepage/home5.jpg')" }}
      >
        <div className="text-white text-center bg-black/40 px-10 py-12 rounded-lg">
          <h2 className="text-3xl font-bold mb-2">ESports Events & Livestreams</h2>
          <p className="text-lg mb-4">You didn’t come this far to stop</p>
          <button
            onClick={() => navigate("/comingsoon")}
            className="px-6 py-2 bg-white text-black font-bold rounded-full hover:bg-black hover:text-white hover:scale-105 transition-transform duration-300"
          >
            Create it
          </button>
        </div>
      </section>

      {/* Love Life Banner */}
      <section
        className="h-[400px] flex items-center justify-center bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/images/Homepage/home6.jpg')" }}
      >
        <div className="text-white text-center bg-black/40 px-10 py-12 rounded-lg">
          <h2 className="text-3xl font-bold mb-2">Experience Love Life</h2>
          <p className="text-lg mb-4">A new concept to dating in games</p>
          <button
            onClick={() => navigate("/comingsoon")}
            className="px-6 py-2 bg-white text-black font-bold rounded-full hover:bg-black hover:text-white hover:scale-105 transition-transform duration-300"
          >
            Create it
          </button>
        </div>
      </section>
    </div>
  );
}
