import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

const SearchBar = () => {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);
    const navigate = useNavigate()
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Fetch data with a debounce to prevent API rate limiting
    useEffect(() => {
        if (!query.trim()) {
            setResults([]);
            setIsOpen(false);
            return;
        }

        const fetchSearchResults = async () => {
            setLoading(true);
            try {
                const response = await fetch(
                    `https://api.coingecko.com/api/v3/search?query=${query}`
                );
                const data = await response.json();
                setResults(data.coins ? data.coins : []);

                setIsOpen(true);
            } catch (error) {
                console.error("Error fetching search results:", error);
            } finally {
                setLoading(false);
            }
        };

        // Wait 500ms after the user stops typing before making the request
        const delayDebounce = setTimeout(() => {
            fetchSearchResults();
        }, 500);

        // Cleanup timeout if user types again before 500ms is up
        return () => clearTimeout(delayDebounce);
    }, [query]);

    return (
        <div className="relative w-full mb-8" ref={dropdownRef}>

            <input
                type="text"
                placeholder="Search for a coin (e.g., Bitcoin)..."
                className="w-full bg-white dark:bg-[#1e293b] p-4 rounded-xl outline-none ring-2 ring-gray-200 dark:ring-blue-900 focus:ring-blue-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 transition-colors duration-200"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => { if (results.length > 0) setIsOpen(true) }}
            />

            {loading && (
                <div className="absolute right-3 top-2.5 text-gray-400 text-sm">
                    Loading...
                </div>
            )}

            {/* Dropdown Results */}
            {isOpen && results.length > 0 && (
                <ul className="absolute z-10 w-full mt-1 bg-white dark:bg-[#1e293b] border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-y-auto">
                    {results.map((coin) => (
                        <li
                            key={coin.id}
                            className="flex items-center px-4 py-3 hover:bg-gray-100 cursor-pointer transition-colors"
                            onClick={() => {
                                console.log("Selected:", coin.id);
                                setIsOpen(false);
                                setQuery("");
                                navigate(`/coins/${coin.id}`);
                            }}
                        >
                            <img
                                src={coin.thumb}
                                alt={coin.name}
                                className="w-6 h-6 mr-3 rounded-full"
                            />
                            <div className="flex flex-col">
                                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                    {coin.name}
                                </span>
                                <span className="text-xs text-gray-500 uppercase">
                                    {coin.symbol}
                                </span>
                            </div>
                            {coin.market_cap_rank && (
                                <span className="ml-auto text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">
                                    Rank #{coin.market_cap_rank}
                                </span>
                            )}
                        </li>
                    ))}
                </ul>
            )}

            {isOpen && !loading && results.length === 0 && query && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-4 text-center text-sm text-gray-500">
                    No coins found.
                </div>
            )}
        </div>
    );
};

export default SearchBar;