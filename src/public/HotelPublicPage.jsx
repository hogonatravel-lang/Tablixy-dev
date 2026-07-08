import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  getPublicHotel,
  getMenuForCustomer,
  getHotelRating,
  getFeedback,
} from "../data/store";
import VerifiedBadge from "../components/VerifiedBadge";
import { Phone, Mail, MapPin, Star } from "lucide-react";

export default function HotelPublicPage() {
  const { hotelId } = useParams();
  const [hotel, setHotel] = useState(null);
  const [menu, setMenu] = useState([]);
  const [rating, setRating] = useState("0");

  useEffect(() => {
    const h = getPublicHotel(hotelId);
    setHotel(h);
    if (h) {
      setMenu(getMenuForCustomer(hotelId).slice(0, 6));
      setRating(getHotelRating(hotelId));
    }
  }, [hotelId]);

  if (!hotel) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#05100a] p-6 text-center text-white">
        <h1 className="mb-2 text-xl font-bold">Hotel not available</h1>
        <p className="mb-4 text-white/50">This hotel is unverified or does not exist.</p>
        <Link to="/" className="text-[#00ff66]">← Back to Tablixy</Link>
      </div>
    );
  }

  const primary = hotel.theme?.primary || "#00ff66";
  const secondary = hotel.theme?.secondary || hotel.theme?.accent || "#05100a";

  return (
    <div className="min-h-screen text-white" style={{ background: secondary }}>
      <header className="border-b border-white/10 px-4 py-8">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <img src={hotel.logo} alt="" className="h-24 w-24 rounded-2xl object-cover ring-2" style={{ ringColor: primary }} />
          <div className="flex-1">
            <h1 className="text-3xl font-extrabold">{hotel.hotelName}</h1>
            <VerifiedBadge className="mt-2" />
            <div className="mt-3 flex flex-wrap justify-center gap-4 text-sm text-white/60 sm:justify-start">
              <span className="flex items-center gap-1"><MapPin size={14} />{hotel.address}</span>
              <span className="flex items-center gap-1"><Phone size={14} />{hotel.phone}</span>
              <span className="flex items-center gap-1"><Mail size={14} />{hotel.email}</span>
            </div>
            <div className="mt-2 flex items-center justify-center gap-1 sm:justify-start" style={{ color: primary }}>
              <Star size={16} fill={primary} /> {rating} rating
            </div>
          </div>
          <Link
            to={`/menu/${hotel.hotelId}?table=1`}
            className="rounded-xl px-6 py-3 font-bold text-black"
            style={{ background: primary }}
          >
            Order Now
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8">
        <h2 className="mb-4 text-xl font-bold">Popular Menu</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {menu.map((item) => (
            <div key={item.id} className="flex gap-3 rounded-2xl border border-white/10 bg-black/20 p-3">
              <img src={item.image} alt="" className="h-20 w-20 rounded-xl object-cover" />
              <div>
                <h3 className="font-semibold">{item.name}</h3>
                <p className="text-xs text-white/45">{item.category}</p>
                <p className="mt-1 font-bold" style={{ color: primary }}>₹{item.price}</p>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
