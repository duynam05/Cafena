import { catalog, roastLevels } from "../data/aiTestingData";

// Bỏ dấu, viết thường để so khớp từ khóa tiếng Việt
const normalize = (text) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .toLowerCase()
    .trim();

const roastOrder = ["light", "medium", "dark"];
const roastLabel = (value) => roastLevels.find((r) => r.value === value).label;

// Điểm: loại cà phê 40, độ rang 30, hương vị 30. Loại sản phẩm vượt ngân sách bị loại.
export function recommend({ type, roast, flavors, budget }, limit = 3) {
  const keywords = flavors.split(/[,;&]/).map(normalize).filter(Boolean);

  return catalog
    .filter((p) => !budget || p.price <= budget)
    .map((p) => {
      const typePoints = type === "Bất kỳ" || p.type === type ? 40 : 0;
      const gap =
        roast === "any"
          ? 0
          : Math.abs(roastOrder.indexOf(roast) - roastOrder.indexOf(p.roast));
      const roastPoints = gap === 0 ? 30 : gap === 1 ? 15 : 0;

      const own = p.flavors.map(normalize);
      const matched = keywords.filter((k) =>
        own.some((f) => f.includes(k) || k.includes(f)),
      );
      const flavorPoints = keywords.length
        ? (30 * matched.length) / keywords.length
        : 30;

      const reasons = [
        typePoints && type !== "Bất kỳ" && `đúng loại ${p.type}`,
        gap === 0 &&
          roast !== "any" &&
          `khớp ${roastLabel(roast).toLowerCase()}`,
        gap === 1 && "độ rang gần với yêu cầu",
        matched.length && `nốt hương ${matched.join(", ")}`,
        budget && "trong ngân sách",
      ].filter(Boolean);

      return {
        product: p,
        score: Math.round((typePoints + roastPoints + flavorPoints) * 10) / 10,
        parts: {
          type: typePoints,
          roast: roastPoints,
          flavor: Math.round(flavorPoints * 10) / 10,
        },
        reason: reasons.length
          ? `Khớp: ${reasons.join("; ")}.`
          : "Ít điểm chung với điều kiện đầu vào.",
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
