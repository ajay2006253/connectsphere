function Dashboard() {
  return (
    <div className="relative text-center space-y-6">

      <h2 className="text-5xl font-bold tracking-tight">
        Welcome to ConnectSphere
      </h2>

      <p className="text-gray-400 text-lg">
        The future of intelligent communication
      </p>

      <div className="flex gap-6 justify-center mt-6">
        <button className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-emerald-500 rounded-full shadow-lg hover:scale-105 transition">
          Get Started
        </button>

        <button className="px-6 py-3 border border-white/20 rounded-full hover:bg-white/10 transition">
          Learn More
        </button>
      </div>

    </div>
  );
}

export default Dashboard;