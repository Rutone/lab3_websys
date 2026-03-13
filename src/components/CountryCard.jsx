import { Link } from "react-router-dom";

function CountryCard({ country }) {
  const code = country?.cca3 || country?.cca2 || "";
  const name = country?.name?.common || country?.name?.official || "Тодорхойгүй улс";
  const flagEmoji = country?.flag || "";
  const flagImage = country?.flags?.png || country?.flags?.svg || "";

  return (
    <li className="country-card">
      {code ? (
        <Link to={`/country/${code}`} className="country-link">
          <span className="country-thumb">
            {flagImage ? (
              <img src={flagImage} alt="" className="country-flag-image" />
            ) : flagEmoji ? (
              <span className="country-flag" aria-hidden="true">
                {flagEmoji}
              </span>
            ) : (
              <span className="country-flag country-flag-fallback" aria-hidden="true">
                ?
              </span>
            )}
          </span>
          <span className="country-main">
            <span className="country-name">{name}</span>
            <span className="country-meta">
              <span className="country-code">{code}</span>
              <span className="country-arrow">Үзэх</span>
            </span>
          </span>
        </Link>
      ) : (
        <span>{name}</span>
      )}
    </li>
  );
}

export default CountryCard;
