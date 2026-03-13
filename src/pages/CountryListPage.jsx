import { useEffect, useMemo, useState } from "react";
import CountryCard from "../components/CountryCard";
import Pagination from "../components/Pagination";

const ALL_COUNTRIES_URL = "https://restcountries.com/v3.1/all?fields=name,cca2,cca3,flag,flags";
const PAGE_SIZE = 10;

function CountryListPage() {
  const [allCountries, setAllCountries] = useState([]);
  const [displayCountries, setDisplayCountries] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    let isMounted = true;

    const fetchAllCountries = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(ALL_COUNTRIES_URL);
        if (!response.ok) {
          throw new Error("Улсуудын жагсаалт татахад алдаа гарлаа.");
        }

        const data = await response.json();
        const sortedData = [...(Array.isArray(data) ? data : [])].sort((a, b) => {
          const aName = a?.name?.common || "";
          const bName = b?.name?.common || "";
          return aName.localeCompare(bName);
        });

        if (isMounted) {
          setAllCountries(sortedData);
          setDisplayCountries(sortedData);
        }
      } catch (fetchError) {
        if (isMounted) {
          setError(fetchError?.message || "Улсуудыг ачаалахад алдаа гарлаа.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchAllCountries();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    setCurrentPage(1);

    if (!trimmed) {
      setSearchLoading(false);
      setDisplayCountries(allCountries);
      setError("");
      return;
    }

    let isMounted = true;
    const controller = new AbortController();

    const fetchSearchResults = async () => {
      setSearchLoading(true);
      setError("");

      try {
        const response = await fetch(
          `https://restcountries.com/v3.1/name/${encodeURIComponent(trimmed)}?fields=name,cca2,cca3,flag,flags`,
          { signal: controller.signal }
        );

        if (response.status === 404) {
          if (isMounted) {
            setDisplayCountries([]);
          }
          return;
        }

        if (!response.ok) {
          throw new Error("Хайлт хийх үед алдаа гарлаа.");
        }

        const data = await response.json();
        const sortedData = [...(Array.isArray(data) ? data : [])].sort((a, b) => {
          const aName = a?.name?.common || "";
          const bName = b?.name?.common || "";
          return aName.localeCompare(bName);
        });

        if (isMounted) {
          setDisplayCountries(sortedData);
        }
      } catch (searchError) {
        if (searchError.name === "AbortError") {
          return;
        }

        if (isMounted) {
          setError(searchError?.message || "Хайлт хийх үед алдаа гарлаа.");
          setDisplayCountries([]);
        }
      } finally {
        if (isMounted) {
          setSearchLoading(false);
        }
      }
    };

    fetchSearchResults();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [query, allCountries]);

  const totalPages = Math.ceil(displayCountries.length / PAGE_SIZE) || 1;

  const paginatedCountries = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    return displayCountries.slice(startIndex, startIndex + PAGE_SIZE);
  }, [displayCountries, currentPage]);

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) {
      return;
    }
    setCurrentPage(page);
  };

  const showLoading = loading || searchLoading;
  const startItem = displayCountries.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0;
  const endItem = Math.min(currentPage * PAGE_SIZE, displayCountries.length);

  return (
    <main className="container">
      <header className="hero">
        <p className="kicker">ITM301 Lab 3</p>
        <h1>Лаборатори</h1>
        <p className="subtitle">Улсуудыг хайж, дэлгэрэнгүй мэдээллийг шууд үзнэ үү.</p>
      </header>

      <section className="panel">
        <label htmlFor="country-search">Улс хайх</label>
        <div className="search-wrap">
          <input
            id="country-search"
            type="text"
            placeholder="Улсын нэр бичнэ үү..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query.trim() && (
            <button type="button" className="clear-btn" onClick={() => setQuery("")}>
              Цэвэрлэх
            </button>
          )}
        </div>
      </section>

      {showLoading && <p>Уншиж байна...</p>}
      {error && !showLoading && <p className="error">Алдаа: {error}</p>}

      {!showLoading && !error && displayCountries.length === 0 && (
        <p>Таны хайлтад тохирох улс олдсонгүй.</p>
      )}

      {!showLoading && !error && displayCountries.length > 0 && (
        <>
          <div className="result-bar">
            <p>
              <strong>{displayCountries.length}</strong> улсаас <strong>{startItem}</strong>-<strong>{endItem}</strong>-г харуулж байна
            </p>
            <p>
              Хуудас <strong>{currentPage}</strong> / <strong>{totalPages}</strong>
            </p>
          </div>

          <ul className="country-list">
            {paginatedCountries.map((country, index) => (
              <CountryCard
                key={`${country?.cca3 || country?.cca2 || country?.name?.common || "country"}-${index}`}
                country={country}
              />
            ))}
          </ul>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </main>
  );
}

export default CountryListPage;
