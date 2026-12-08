import { useState } from "react";

export default function StarRating() {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  const displayedRating = hoverRating || rating;

  const getRatingValue = (e, star) => {
    const { left, width } =
      e.currentTarget.getBoundingClientRect();

    const position = e.clientX - left;

    return position < width / 2
      ? star - 0.5
      : star;
  };

  return (
    <div style={{ display: "flex", gap: "4px" }}>
      {[1, 2, 3, 4, 5].map((star) => {
        let fillPercentage = 0;

        if (displayedRating >= star) {
          fillPercentage = 100;
        } else if (displayedRating >= star - 0.5) {
          fillPercentage = 50;
        }

        return (
          <div
            key={star}
            onMouseMove={(e) =>
              setHoverRating(
                getRatingValue(e, star)
              )
            }
            onClick={(e) =>
              setRating(
                getRatingValue(e, star)
              )
            }
            onMouseLeave={() =>
              setHoverRating(0)
            }
            style={{
              position: "relative",
              cursor: "pointer",
              fontSize: "40px",
              width: "40px",
              height: "40px",
            }}
          >
            {/* Empty Star */}
            <span
              style={{
                color: "#ddd",
                position: "absolute",
              }}
            >
              ★
            </span>

            {/* Filled Portion */}
            <span
              style={{
                color: "gold",
                position: "absolute",
                overflow: "hidden",
                width: `${fillPercentage}%`,
                whiteSpace: "nowrap",
              }}
            >
              ★
            </span>
          </div>
        );
      })}

      <p>Rating: {rating}</p>
    </div>
  );
}
