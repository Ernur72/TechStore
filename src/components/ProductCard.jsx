import { useContext } from "react";
import { Store } from "../store";
import { Link } from "react-router-dom";

function ProductCard({ product, onViewDetails, onAddToCart, onBuyNow }) {
  const { favorites, toggleFavorite } = useContext(Store);
  const saved = favorites.includes(product.id);
  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <img src={product.image} alt={product.name} className="product-image" />
      </div>

      <div className="product-info">
        <span className="product-category">{product.category}</span>

        <h3>{product.name}</h3>

        <p className="product-description">{product.description}</p>

        <p className="product-price">
          {product.price.toLocaleString("en-US")} ₸
        </p>

        <div className="product-buttons">
          <button
            className="button button-primary"
            onClick={() => onAddToCart(product)}
          >
            Add to Cart
          </button>

          <button
            className="button button-buy"
            onClick={() => onBuyNow(product)}
          >
            Buy Now
          </button>

          <button
            className="button button-outline"
            aria-pressed={saved}
            onClick={() => toggleFavorite(product.id)}
          >
            {saved ? "♥ Saved" : "♡ Save"}
          </button>
          {onViewDetails ? (
            <button
              className="button button-outline"
              onClick={() => onViewDetails(product)}
            >
              View Details
            </button>
          ) : (
            <Link
              className="button button-outline"
              to={"/products/" + product.id}
            >
              Details
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
