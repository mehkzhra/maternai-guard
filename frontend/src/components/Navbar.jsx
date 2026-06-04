import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
      <Link to="/" className="text-2xl font-bold text-pink-600">
        MaternAI Guard
      </Link>

      <div className="flex gap-6 items-center">
        <Link to="/" className="text-gray-700 hover:text-pink-600">Home</Link>
        <Link to="/login" className="text-gray-700 hover:text-pink-600">Login</Link>
        <Link to="/register" className="bg-pink-600 text-white px-4 py-2 rounded-lg">
          Register
        </Link>
      </div>
    </nav>
  );
}