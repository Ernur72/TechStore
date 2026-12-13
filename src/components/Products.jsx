import { useMemo, useEffect, useState } from "react";
import ProductCard from "./ProductCard";
import { useNavigate } from "react-router-dom";
import Notes from "./Notes";

function Products({ products = [], onAddToCart, onBuyNow }) {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortOption, setSortOption] = useState("default");

  // Midterm Task 2: wait 500 ms after typing before filtering.
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm.trim().toLowerCase());
    }, 500);

    // Cancel the previous search if the user types again.
    return () => {
      clearTimeout(timeoutId);
    };
  }, [searchTerm]);

  const categories = [
    ...new Set(products.map((product) => product.category).filter(Boolean)),
  ];

  const filteredProducts = useMemo(() => {
    const filteredProducts = products.filter((product) => {
      const name = (product.name || "").toLowerCase();
      const matchesName = name.includes(debouncedSearchTerm);
      const matchesCategory =
        categoryFilter === "all" || product.category === categoryFilter;

      return matchesName && matchesCategory;
    });

    if (sortOption === "price-asc") {
      filteredProducts.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortOption === "price-desc") {
      filteredProducts.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortOption === "name-asc") {
      filteredProducts.sort((a, b) =>
        (a.name || "").localeCompare(b.name || "", "ru"),
      );
    } else if (sortOption === "name-desc") {
      filteredProducts.sort((a, b) =>
        (b.name || "").localeCompare(a.name || "", "ru"),
      );
    }

    return filteredProducts;
  }, [products, categoryFilter, debouncedSearchTerm, sortOption]);

  function resetFilters() {
    setSearchTerm("");
    setDebouncedSearchTerm("");
    setCategoryFilter("all");
    setSortOption("default");
  }

  return (
    <>
      <section id="products" className="products-section">
        <div className="catalog-heading">
          <div>
            <p className="catalog-eyebrow">TECHSTORE</p>
            <h2>Каталог товаров</h2>
            <p>Найди технику, которая подходит именно тебе.</p>
          </div>
        </div>

        <div className="catalog-controls">
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Поиск по названию..."
            aria-label="Поиск товаров по названию"
          />

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            aria-label="Фильтр по категории"
          >
            <option value="all">Все категории</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            value={sortOption}
            onChange={(event) => setSortOption(event.target.value)}
            aria-label="Сортировка товаров"
          >
            <option value="default">Без сортировки</option>
            <option value="price-asc">Цена: по возрастанию</option>
            <option value="price-desc">Цена: по убыванию</option>
            <option value="name-asc">Название: А–Я</option>
            <option value="name-desc">Название: Я–А</option>
          </select>
        </div>

        <p className="catalog-count">
          Найдено товаров: {filteredProducts.length}{" "}
          {searchTerm.trim().toLowerCase() !== debouncedSearchTerm &&
            "· Поиск..."}
        </p>

        {filteredProducts.length > 0 ? (
          <div className="products">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
                onBuyNow={onBuyNow}
                onViewDetails={(item) => navigate("/products/" + item.id)}
              />
            ))}
          </div>
        ) : (
          <div className="no-products">
            <h3>Товары не найдены</h3>
            <p>Попробуй изменить запрос или выбрать другую категорию.</p>
            <button type="button" onClick={resetFilters}>
              Сбросить поиск и фильтры
            </button>
          </div>
        )}
      </section>

      <Notes />
    </>
  );
}

export default Products;
