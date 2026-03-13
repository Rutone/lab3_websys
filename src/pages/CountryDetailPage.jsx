import { Link, useParams } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";

function formatList(value, fallback = "N/A") {
  if (!value) {
    return fallback;
  }

  if (Array.isArray(value)) {
    return value.length ? value.join(", ") : fallback;
  }

  if (typeof value === "object") {
    const values = Object.values(value);
    return values.length ? values.join(", ") : fallback;
  }

  return String(value);
}

function CountryDetailPage() {
  const { code } = useParams();
  const [country, setCountry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchCountryDetail = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`https://restcountries.com/v3.1/alpha/${encodeURIComponent(code || "")}`);

        if (!response.ok) {
          throw new Error("Улсын дэлгэрэнгүй мэдээлэл татахад алдаа гарлаа.");
        }

        const data = await response.json();
        const selected = Array.isArray(data) ? data[0] : data;

        if (isMounted) {
          setCountry(selected || null);
        }
      } catch (detailError) {
        if (isMounted) {
          setError(detailError?.message || "Дэлгэрэнгүй мэдээлэл ачаалахад алдаа гарлаа.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchCountryDetail();

    return () => {
      isMounted = false;
    };
  }, [code]);

  const latlng = country?.latlng;
  const latitude = Array.isArray(latlng) ? latlng[0] : null;
  const longitude = Array.isArray(latlng) ? latlng[1] : null;

  const mapUrl = useMemo(() => {
    if (typeof latitude !== "number" || typeof longitude !== "number") {
      return "";
    }

    return `https://www.google.com/maps?q=${latitude},${longitude}`;
  }, [latitude, longitude]);

  if (loading) {
    return (
      <main className="container">
        <header className="hero">
          <p className="kicker">ITM301 Lab 3</p>
          <h1>Лабораторийн ажил 3</h1>
        </header>
        <p className="state-block">Уншиж байна...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="container">
        <header className="hero">
          <p className="kicker">ITM301 Lab 3</p>
          <h1>Лаборатори</h1>
        </header>
        <p className="error state-block">Алдаа: {error}</p>
        <Link to="/" className="back-link">
          Улсуудын жагсаалт руу буцах
        </Link>
      </main>
    );
  }

  if (!country) {
    return (
      <main className="container">
        <header className="hero">
          <p className="kicker">ITM301 Lab 3</p>
          <h1>Лабораторийн ажил 3</h1>
        </header>
        <p className="state-block">Улсын мэдээлэл олдсонгүй.</p>
        <Link to="/" className="back-link">
          Улсуудын жагсаалт руу буцах
        </Link>
      </main>
    );
  }

  const infoRows = [
    ["Энгийн нэр", country?.name?.common || "N/A"],
    ["Албан ёсны нэр", country?.name?.official || "N/A"],
    ["Нийслэл", formatList(country?.capital)],
    ["Хүн ам", country?.population?.toLocaleString?.() || "N/A"],
    ["Бүс нутаг", country?.region || "N/A"],
    ["Дэд бүс", country?.subregion || "N/A"],
    ["Газар нутаг (км2)", country?.area?.toLocaleString?.() || "N/A"],
    ["Хэл", formatList(country?.languages)],
    ["Мөнгөн тэмдэгт", formatList(country?.currencies ? Object.values(country.currencies).map((c) => c?.name).filter(Boolean) : [])],
    ["Цагийн бүс", formatList(country?.timezones)],
    ["Тив", formatList(country?.continents)],
    ["Хил залгаа улсууд", formatList(country?.borders)],
    ["НҮБ-ын гишүүн", country?.unMember ? "Тийм" : "Үгүй"],
    ["Долоо хоногийн эхлэл", country?.startOfWeek || "N/A"],
    ["Туг", country?.flag || "N/A"]
  ];

  return (
    <main className="container">
      <header className="hero">
        <p className="kicker">ITM301 Lab 3</p>
        <h1>Лаборатори</h1>
      </header>

      <Link to="/" className="back-link">
        Улсуудын жагсаалт руу буцах
      </Link>

      <section className="details-card">
        <h2>{country?.name?.common || "Улсын мэдээлэл"}</h2>

        <div className="details-grid">
          {infoRows.map(([label, value]) => (
            <div key={label} className="detail-item">
              <span className="label">{label}</span>
              <span>{value}</span>
            </div>
          ))}

          <div className="detail-item">
            <span className="label">Координат (өргөрөг, уртраг)</span>
            {mapUrl ? (
              <a href={mapUrl} target="_blank" rel="noreferrer" className="map-link">
                {latitude}, {longitude}
              </a>
            ) : (
              <span>N/A</span>
            )}
          </div>
        </div>

        {country?.flags?.svg && (
          <div className="flag-wrap">
            <img src={country.flags.svg} alt={`${country?.name?.common || "Улс"} туг`} className="flag-image" />
          </div>
        )}
      </section>
    </main>
  );
}

export default CountryDetailPage;
